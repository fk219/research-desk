import { ingestionJobModel, libraryChunkModel, libraryDocumentModel } from "../models/library.model.js"
import { chunkText, embedText, makeShareId, tokenize } from "./library.service.js"

const processJob = async (job) => {
    if (!job) return

    const document = await libraryDocumentModel.findOne({
        _id: job.document,
        user: job.user
    })
    if (!document) {
        job.status = "failed"
        job.error = "Document no longer exists."
        job.finishedAt = new Date()
        await job.save()
        return
    }

    try {
        job.status = "processing"
        job.startedAt = job.startedAt || new Date()
        job.error = ""
        await job.save()

        document.status = "processing"
        document.error = ""
        await document.save()

        const chunks = chunkText(document.content)
        if (!chunks.length) throw new Error("Document has no readable text.")

        await libraryChunkModel.deleteMany({ document: document._id })
        await libraryChunkModel.insertMany(
            chunks.map((text, index) => ({
                user: document.user,
                document: document._id,
                index,
                text,
                terms: [...new Set(tokenize(text))].slice(0, 500),
                embedding: embedText(text)
            }))
        )

        document.status = "ready"
        document.chunkCount = chunks.length
        document.charCount = document.content.length
        document.shareId = document.shareId || makeShareId()
        document.error = ""
        await document.save()

        job.status = "ready"
        job.finishedAt = new Date()
        await job.save()
    } catch (error) {
        const message = error instanceof Error ? error.message : "Ingestion failed."
        document.status = "failed"
        document.error = message
        await document.save().catch(() => undefined)

        job.status = "failed"
        job.error = message
        job.finishedAt = new Date()
        await job.save().catch(() => undefined)
        console.error("Library ingestion failed:", message)
    }
}

const concurrency = () => Math.max(1, Number(process.env.INGESTION_CONCURRENCY || 2))
const pollMs = () => Math.max(250, Number(process.env.INGESTION_POLL_MS || 1500))
let active = 0
let poller = null
let paused = false

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Claim exactly one queued job atomically. Two API instances can share the
 * queue without processing the same row twice.
 */
export const claimNextJob = async () =>
    ingestionJobModel.findOneAndUpdate(
        { status: "queued" },
        {
            $set: { status: "processing", startedAt: new Date() },
            $inc: { attempts: 1 }
        },
        { new: true, sort: { createdAt: 1 } }
    )

const pump = () => {
    if (paused) return
    while (active < concurrency()) {
        active += 1
        void claimNextJob()
            .then(async (job) => {
                if (!job) return false
                await processJob(job)
                return true
            })
            .then((worked) => {
                active -= 1
                if (worked) pump()
            })
            .catch((error) => {
                active -= 1
                console.error("Library ingestion worker failed:", error.message)
            })
    }
}

export const enqueueDocument = async ({ documentId, userId }) => {
    const job = await ingestionJobModel.create({
        user: userId,
        document: documentId,
        status: "queued"
    })

    pump()
    return job
}

export const resumeQueuedJobs = async () => {
    const jobs = await ingestionJobModel.find({
        status: { $in: ["queued", "processing"] }
    })
    for (const job of jobs) {
        if (job.status === "processing") {
            job.status = "queued"
            await job.save()
        }
    }
    if (jobs.length) pump()
    return jobs.length
}

/**
 * Polling is a safety net for jobs created by another API instance. Local
 * enqueues still start immediately, so the latency is unchanged.
 */
export const startIngestionWorker = () => {
    paused = false
    if (poller) return poller
    poller = setInterval(() => pump(), pollMs())
    poller.unref?.()
    return poller
}

export const stopIngestionWorker = async () => {
    paused = true
    if (poller) clearInterval(poller)
    poller = null
    const deadline = Date.now() + 5_000
    while (active > 0 && Date.now() < deadline) await sleep(25)
}
