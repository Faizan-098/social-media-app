# Social Media Backend (YouTube-like)

This repository contains the backend for a YouTube-like social media app built with Node.js, Express and MongoDB. It provides user authentication (JWT via cookies), video upload (Cloudinary), comments, likes, playlists, subscriptions and lightweight social features (tweets).

## Highlights
- Express API with modular controllers and routes
- Mongoose models for Users, Videos, Comments, Likes, Playlists, Subscriptions and Tweets
- JWT-based access & refresh tokens stored in cookies
- File uploads handled with `multer` and persisted to Cloudinary
- Simple pagination, search and ownership checks for protected resources

## Architecture
- Entry: [src/app.js](src/app.js) mounts API routers under `/api/v1/*`.
- DB: [src/db/db.js](src/db/db.js) connects to MongoDB via `process.env.MONGO_URI`.
- Auth: [src/middlewares/auth.middleware.js](src/middlewares/auth.middleware.js) validates JWT access tokens from cookies.
- Uploads: [src/middlewares/multer.middleware.js](src/middlewares/multer.middleware.js) writes temporary files to `public/temp` and [src/utils/cloudinary.js](src/utils/cloudinary.js) uploads them to Cloudinary.

## Models (brief)
- `User` ([src/models/user.model.js](src/models/user.model.js)): username, email, fullName, avatar, coverImage, password(hashed), refreshToken, watchHistory
- `Video` ([src/models/video.model.js](src/models/video.model.js)): videoFile, thumbnail, owner (User), title, description, duration, isPublished
- `Comment` ([src/models/comment.model.js](src/models/comment.model.js)): content, video, owner
- `Like` ([src/models/like.model.js](src/models/like.model.js)): comment, video, tweet, likeBy
- `Playlist` ([src/models/playlist.model.js](src/models/playlist.model.js)): name, description, videos[], owner
- `Subscription` ([src/models/subscription.model.js](src/models/subscription.model.js)): subscriber, channel
- `Tweet` ([src/models/tweet.model.js](src/models/tweet.model.js)): content, owner

## Key Endpoints
Base path: `/api/v1`

- Users: [src/routes/user.routes.js](src/routes/user.routes.js)
	- `POST /api/v1/users/register` — Register (multipart: `avatar`, optional `coverImage`)
	- `POST /api/v1/users/login` — Login (sets `accessToken` and `refreshToken` cookies)
	- `POST /api/v1/users/refresh-access-token` — Refresh tokens
	- `POST /api/v1/users/logout` — Logout (clears cookies)
	- `GET /api/v1/users/get-current-user` — Get current user (protected)
	- `PATCH /api/v1/users/change-password` — Change password (protected)
	- `PATCH /api/v1/users/avatar` — Update avatar (protected, single file)
	- `PATCH /api/v1/users/cover-image` — Update cover image (protected, single file)
	- `PATCH /api/v1/users/update-user` — Update profile (protected)
	- `GET /api/v1/users/get-channel-profile/:channelId` — Get channel profile (protected)

- Videos: [src/routes/video.routes.js](src/routes/video.routes.js)
	- `POST /api/v1/videos` — Publish video (multipart: `videoFile`, `thumbnail`) (protected)
	- `GET /api/v1/videos` — List videos (protected, supports `page`, `limit`, `sortType`, `query`)
	- `GET /api/v1/videos/:videoId` — Get video by id (protected)
	- `PATCH /api/v1/videos/:videoId` — Update video (thumbnail optional) (protected)
	- `DELETE /api/v1/videos/:videoId` — Delete video (protected)
	- `PATCH /api/v1/videos/toggle/publish/:videoId` — Toggle publish status (protected)

- Comments: [src/routes/comment.routes.js](src/routes/comment.routes.js)
	- `GET /api/v1/comments/:videoId` — Get comments for a video (protected)
	- `POST /api/v1/comments/:videoId` — Add comment (protected)
	- `PATCH /api/v1/comments/:commentId` — Update comment (protected)
	- `DELETE /api/v1/comments/:commentId` — Delete comment (protected)

- Likes: [src/routes/like.routes.js](src/routes/like.routes.js)
	- `POST /api/v1/likes/toggle/video/:videoId` — Toggle like on video (protected)
	- `POST /api/v1/likes/toggle/comment/:commentId` — Toggle like on comment (protected)
	- `POST /api/v1/likes/toggle/tweet/:tweetId` — Toggle like on tweet (protected)
	- `GET /api/v1/likes/videos` — Get liked videos (protected)

- Playlists: [src/routes/playlist.routes.js](src/routes/playlist.routes.js)
	- `POST /api/v1/playlists` — Create playlist (protected)
	- `PATCH /api/v1/playlists/:playlistId` — Update playlist (protected)
	- `DELETE /api/v1/playlists/:playlistId` — Delete playlist (protected)
	- `GET /api/v1/playlists/:userId` — Get playlists for user (protected)
	- `GET /api/v1/playlists/:playlistId` — Get playlist by id (protected)
	- `POST /api/v1/playlists/:playlistId/:videoId` — Add video to playlist (protected)
	- `POST /api/v1/playlists/remove/:playlistId/:videoId` — Remove video from playlist (protected)

- Subscriptions: [src/routes/subscription.routes.js](src/routes/subscription.routes.js)
	- `POST /api/v1/subscriptions/:channelId` — Toggle subscription to a channel (protected)
	- `GET /api/v1/subscriptions/channel/:channelId` — Get channel subscribers (protected)
	- `GET /api/v1/subscriptions/subscribed/:subscriberId` — Get channels a user is subscribed to (protected)

- Tweets: [src/routes/tweet.routes.js](src/routes/tweet.routes.js)
	- `POST /api/v1/tweets` — Create tweet (protected)
	- `PATCH /api/v1/tweets/:tweetId` — Update tweet (protected)
	- `DELETE /api/v1/tweets/:tweetId` — Delete tweet (protected)
	- `GET /api/v1/tweets` — Get tweets for current user (protected)

- Dashboard & Health: [src/routes/dashboard.routes.js](src/routes/dashboard.routes.js), [src/routes/healthCheck.routes.js](src/routes/healthCheck.routes.js)
	- `GET /api/v1/dashboard/videos` — Channel videos (protected)
	- `GET /api/v1/dashboard/stats` — Channel stats (protected)
	- `GET /api/v1/healthcheck` — Health check (protected)

## Environment Variables
- `MONGO_URI` — MongoDB connection string (required)
- `PORT` — Server port (default in server.js)
- `NODE_ENV` — `development` or `production`
- `CORS_ORIGIN` — Frontend origin for CORS
- `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` — JWT secrets
- `ACCESS_TOKEN_EXPIRY`, `REFRESH_TOKEN_EXPIRY` — Token expiry strings (e.g. `1d`, `7d`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_CLOUD_API_KEY`, `CLOUDINARY_CLOUD_API_SECRET` — Cloudinary credentials

## Installation & Run
1. Install dependencies

```bash
npm install
```

2. Create a `.env` file with the variables above.

3. Run the server in development

```bash
npm run dev
```

Server entry: [server.js](server.js)

## Notes / Implementation Details
- File uploads: `multer` writes temporary files to `public/temp` then files are uploaded to Cloudinary and deleted locally by `src/utils/cloudinary.js`.
- Authentication: access token is read from `accessToken` cookie by `auth.middleware.js`. Refresh token flow exists at `/api/v1/users/refresh-access-token`.
- Responses use a small wrapper `ApiResponse` and errors are thrown as `ApiError`.

## Next steps / Suggestions
- Add API docs (Swagger or Postman collection) for easy testing.
- Add tests for controllers and auth flows.
- Add rate-limiting and input validation (celebrate/Joi) for production readiness.

---
If you want, I can: generate a Postman collection for these endpoints, add Swagger UI, or expand the README with sample requests. Tell me which you'd like next.
