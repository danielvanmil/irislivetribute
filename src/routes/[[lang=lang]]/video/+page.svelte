<script lang="ts">
	import { currentLang } from '#lib/i18n.ts';
	import PlaylistPlayer from '#lib/PlaylistPlayer.svelte';
	// import VideoCarousel from '#lib/VideoCarousel.svelte';
	import { featuredPlaylistId /* , playlistId, playlistUrl */ } from '#lib/videos.ts';

	const lang = $derived(currentLang());
	const t = $derived(
		{
			nl: {
				description: 'Bekijk Īris, de tributeband van Līve, op het podium.',
				intro: 'Zie en hoor wat je bij een show van Īris kunt verwachten.',
				playlist: 'Bekijk de hele playlist op YouTube',
				carousel: "Video's van Īris",
				slider: {
					browse: 'gebruik de pijltjestoetsen om te bladeren',
					of: 'van',
					previous: 'Vorige video',
					next: 'Volgende video',
					play: 'Afspelen'
				}
			},
			en: {
				description: 'Watch Īris, the tribute band to Līve, on stage.',
				intro: 'See and hear what an Īris show is like.',
				playlist: 'Watch the full playlist on YouTube',
				carousel: 'Īris videos',
				slider: undefined
			}
		}[lang]
	);
</script>

<svelte:head>
	<title>Video – Īris</title>
	<meta name="description" content={t.description} />
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-12 sm:py-16">
	<h1 class="text-4xl font-bold tracking-wide text-iris-white uppercase sm:text-5xl">Video</h1>
	<div class="mt-4 h-1 w-16 bg-iris-red"></div>

	<p class="mt-8 text-lg text-iris-grey">{t.intro}</p>

	<!-- Full screen width on phones (cancels the page padding), so the videos are as big as possible. -->
	<div class="-mx-4 mt-8 grid grid-cols-1 gap-10 sm:mx-0 sm:mt-10 sm:gap-12">
		<PlaylistPlayer playlistId={featuredPlaylistId} />
		<!-- Second playlist hidden for now; re-enable by uncommenting (and its imports above). -->
		<!-- <VideoCarousel {playlistId} label={t.carousel} text={t.slider} /> -->
	</div>

	<!-- "Watch the full playlist" button hidden along with the second playlist; re-enable by
	     uncommenting (and playlistUrl in the imports above). -->
	<!--
	External link to YouTube, not a route, so resolve() doesn't apply.
	eslint-disable svelte/no-navigation-without-resolve
	<a
		href={playlistUrl}
		target="_blank"
		rel="noopener noreferrer"
		class="mt-10 flex w-full items-center justify-center gap-2 rounded-lg sm:inline-flex sm:w-auto border border-iris-line px-5 py-3 text-sm font-semibold text-iris-white transition hover:border-iris-red"
	>
		{t.playlist}
		<span class="text-iris-red" aria-hidden="true">→</span>
	</a>
	eslint-enable svelte/no-navigation-without-resolve
	-->
</div>
