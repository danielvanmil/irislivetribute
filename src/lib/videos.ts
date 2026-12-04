// The video page shows two YouTube playlists, each in a single player — add/remove/reorder
// videos on YouTube only. The playlists are fetched in the browser at runtime via the YouTube
// Data API, so changes show up without a redeploy. If the API call fails, the player falls
// back to YouTube's own playlist embed.
//
// The API key below is visible to every visitor: restrict it in Google Cloud Console to the
// site's domain and to "YouTube Data API v3".
export const LIVE_YOUTUBE_API_KEY = 'AIzaSyDzgmU5iesaJTMnhPEg3ola3WzolfalJVE';

// Shown first, at the top of the video page.
export const featuredPlaylistId = 'PLWzBJYLSznEw';

// Shown below it; also the "watch the full playlist" link.
export const playlistId = 'PLRAUGr739R_g';
export const playlistUrl = `https://www.youtube.com/playlist?list=${playlistId}`;

export type Video = { id: string; title: string };

type PlaylistItemsResponse = {
	nextPageToken?: string;
	items: { snippet: { title: string; resourceId: { videoId: string } } }[];
};

/** Reads a full playlist via the YouTube Data API (works in the browser). */
export async function fetchPlaylistApi(
	id: string = playlistId,
	apiKey: string = LIVE_YOUTUBE_API_KEY
): Promise<Video[]> {
	const videos: Video[] = [];
	let pageToken = '';
	do {
		const params = new URLSearchParams({
			part: 'snippet',
			maxResults: '50',
			playlistId: id,
			key: apiKey
		});
		if (pageToken) params.set('pageToken', pageToken);
		const res = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`);
		if (!res.ok) throw new Error(`YouTube API: HTTP ${res.status}`);
		const data = (await res.json()) as PlaylistItemsResponse;
		for (const { snippet } of data.items) {
			// Private/deleted videos stay in the playlist but can't be played.
			if (snippet.title === 'Private video' || snippet.title === 'Deleted video') continue;
			videos.push({ id: snippet.resourceId.videoId, title: snippet.title });
		}
		pageToken = data.nextPageToken ?? '';
	} while (pageToken);
	return videos;
}
