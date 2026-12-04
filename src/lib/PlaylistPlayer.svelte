<script lang="ts">
	import { fetchPlaylistApi, type Video } from '#lib/videos.ts';

	let { playlistId }: { playlistId: string } = $props();

	// The playlist is only fetched at runtime in the browser, never baked in at build time.
	let videos = $state<Video[]>([]);
	let failed = $state(false);

	$effect(() => {
		fetchPlaylistApi(playlistId)
			.then((fresh) => (videos = fresh))
			.catch((err) => {
				console.warn(`Could not load YouTube playlist ${playlistId}:`, err);
				failed = true;
			});
	});

	// Start at the first playable video and continue through the whole playlist. If the API
	// call fails, fall back to YouTube's own playlist embed.
	const src = $derived(
		videos.length
			? `https://www.youtube-nocookie.com/embed/${videos[0].id}?list=${playlistId}`
			: failed
				? `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}`
				: ''
	);
</script>

<!-- Edge to edge on phones (the parent gives it the full width), a rounded card from sm up. -->
<div
	class="aspect-video overflow-hidden border-y border-iris-line bg-iris-black sm:rounded-xl sm:border"
>
	{#if src}
		<iframe
			class="size-full"
			{src}
			title={videos[0]?.title ?? 'YouTube playlist'}
			allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
			referrerpolicy="strict-origin-when-cross-origin"
			allowfullscreen
		></iframe>
	{/if}
</div>
