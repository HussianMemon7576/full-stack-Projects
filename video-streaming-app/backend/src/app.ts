import express from "express";
import cookieParser from "cookie-parser"
import cors from "cors"
import authRoutes from "./routes/auth.routes.js" ;
import videoRoutes from "./routes/video.routes.js"
import { errorHandler } from "./middlewares/error.middleware.js";
import tweetRoutes from "../src/routes/tweet.routes.js"
import likeRoutes from "../src/routes/like.routes.js"
import commentRouter from "../src/routes/comment.routes.js"
import playlistRouter from "../src/routes/playlist.routes.js"
import subscriptionRouter from "../src/routes/subscription.routes.js"
const app = express();

app.use(cors({
    origin : process.env.CORS_ORIGIN || "http://localhost:3000",
        allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,

    
}));
app.use(express.json({strict:true}));
app.use(express.static("public"));
app.use(cookieParser())

app.use("/api/v1/auth",authRoutes)
app.use("/api/v1/video",videoRoutes)
app.use("/api/v1/tweet",tweetRoutes)
app.use("/api/v1/likes" , likeRoutes)
app.use("/api/v1/comments" , commentRouter)
app.use("/api/v1/playlist" , playlistRouter)
app.use("/api/v1/subscriptions" , subscriptionRouter)
app.use(errorHandler);

export default app
