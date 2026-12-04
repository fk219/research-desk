import rateLimit from "express-rate-limit"

// The suite makes many auth/account requests from one loopback address. Rate
// limiting is enforced in production and development, not in unit tests.
const skipInTests = () => process.env.NODE_ENV === "test"

const rateLimitHandler = (message) => (req, res) => {
    res.status(429).json({
        success: false,
        message,
        code: "RATE_LIMITED"
    })
}

// Applied to the whole auth router in app.js.
const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipInTests,
    handler: rateLimitHandler(
        "Too many account attempts from this address. Wait a minute and try again."
    )
})

// Account changes are rarer and more sensitive than ordinary reads, so this
// sits on top of the auth limiter applied to the whole router.
const accountLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 6,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipInTests,
    handler: rateLimitHandler(
        "Too many account requests from this address. Wait a minute and try again."
    )
})

// The demo endpoint is stricter because it creates a shared session.
const demoLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 3,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipInTests,
    handler: rateLimitHandler(
        "The demo desk is being opened too often from this address. Wait a minute and try again."
    )
})

// One line of defence in front of the daily question quota.
const messageLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipInTests,
    handler: rateLimitHandler(
        "That is a lot of questions in one minute. Pause a moment, then send again."
    )
})

export { authLimiter, accountLimiter, demoLimiter, messageLimiter }
