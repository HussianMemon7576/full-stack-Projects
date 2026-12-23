import express from "express"
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { createPlaylist, deletePlaylist, deleteVideoPlaylist, getAllUserPlaylist, getPlaylistDetails, updatePlaylist, uploadVideo } from "../controllers/playlist.controller.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { createPlaylistSchema, deleteVideoParamsSchema, getAllPlaylistSchema, playlistParamsSchema, updatePlaylistSchema, uploadVideoinPlayListSchema } from "../validation/playlist.validation.js";

const router = express.Router()

router.route("/create-playlist").post(verifyJwt , parseSchema(createPlaylistSchema),createPlaylist)

router.route("/upload-video/:playListId/:videoId").post(verifyJwt , parseSchema(uploadVideoinPlayListSchema , "params"), uploadVideo )
router.route("/update-playlist/:playlistId").patch(verifyJwt , parseSchema(updatePlaylistSchema),parseSchema(playlistParamsSchema , "params") , updatePlaylist)
router.route("/delete-video-playlist/:playlistId/:videoId").delete(verifyJwt , parseSchema(deleteVideoParamsSchema , "params"), deleteVideoPlaylist)
router.route("/delete-playlist/:playlistId").delete( verifyJwt, parseSchema(playlistParamsSchema, "params"), deletePlaylist);
router.route("/get-all-playlist/:userPlaylistId").get(verifyJwt , parseSchema(getAllPlaylistSchema , "params"), getAllUserPlaylist )
router.route("/get-all-playlist-videos/:playlistId").get(verifyJwt , parseSchema(playlistParamsSchema ,"params"), getPlaylistDetails)
export default router