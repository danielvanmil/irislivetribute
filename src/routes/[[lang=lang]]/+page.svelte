<script lang="ts">
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/iris-logo-black.webp';
	import { currentLang, langParam } from '#lib/i18n.ts';
	import FilmCountdown from '#lib/FilmCountdown.svelte';
	import { featuredPlaylistId } from '#lib/videos.ts';

	// Promo video: after 10 seconds the first playlist's player is added on top of the logo,
	// fully transparent. Once YouTube has loaded it, it fades in (opacity 0 -> 1) while the logo
	// fades out. Browsers only allow autoplay when muted, so it starts muted — visitors can
	// unmute in the player.
	// An old-movie overlay with a faint countdown shows when the video will start: it stays
	// hidden for the first 5 seconds, then slowly fades in over the logo and counts down from 10. Clicking it starts
	// the video right away.
	const COUNTDOWN_DELAY_S = 5;
	const COUNTDOWN_S = 10;
	let secondsLeft = $state(COUNTDOWN_S);
	let countdownStarted = $state(false); // false during prerender, so the countdown isn't in the HTML
	let promoMounted = $state(false);
	let promoVisible = $state(false);
	// Visitors who ask for reduced motion get the player without autoplay.
	let reducedMotion = $state(false);

	function startPromo() {
		secondsLeft = 0;
		promoMounted = true;
	}

	$effect(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let interval: ReturnType<typeof setInterval> | undefined;
		const delay = setTimeout(() => {
			countdownStarted = true;
			interval = setInterval(() => {
				if (secondsLeft <= 1) {
					clearInterval(interval);
					startPromo();
				} else {
					secondsLeft -= 1;
				}
			}, 1000);
		}, COUNTDOWN_DELAY_S * 1000);
		return () => {
			clearTimeout(delay);
			clearInterval(interval);
		};
	});

	const promoSrc = $derived(
		`https://www.youtube-nocookie.com/embed/videoseries?list=${featuredPlaylistId}&playsinline=1` +
			(reducedMotion ? '' : '&autoplay=1&mute=1')
	);

	const lang = $derived(currentLang());
	const t = $derived(
		{
			nl: {
				button: 'Bekijk de shows',
				promo: 'Promovideo van Īris',
				startsIn: 'Video start over',
				playNow: 'Video nu afspelen'
			},
			en: {
				button: 'See upcoming shows',
				promo: 'Īris promo video',
				startsIn: 'Video starts in',
				playNow: 'Play video now'
			}
		}[lang]
	);
</script>

<svelte:head>
	<title>Īris – A tribute to Līve</title>
</svelte:head>

<section>
	<div class="mx-auto flex max-w-4xl flex-col items-center px-4 py-12 text-center sm:py-16">
		<!-- Logo and promo video share one grid cell, so they cross-fade in the same spot. -->
		<div class="relative grid w-full max-w-3xl place-items-center">
			<img
				src={logo}
				alt="Īris – A tribute to the band Līve"
				width="1024"
				height="1024"
				aria-hidden={promoVisible}
				class="col-start-1 row-start-1 h-auto w-full max-w-md transition-opacity duration-[2000ms] ease-in-out motion-reduce:transition-none {promoVisible
					? 'opacity-0'
					: 'opacity-100'}"
			/>

			{#if countdownStarted}
				<div class="col-start-1 row-start-1 flex size-full items-center justify-center">
					<FilmCountdown
						seconds={secondsLeft}
						hidden={promoVisible}
						label="{t.playNow} ({t.startsIn} {secondsLeft} s)"
						onclick={startPromo}
					/>
				</div>
			{/if}

			{#if promoMounted}
				<div
					class="col-start-1 row-start-1 aspect-video w-full overflow-hidden rounded-xl border border-iris-line bg-iris-black transition-opacity duration-[2000ms] ease-in-out motion-reduce:transition-none {promoVisible
						? 'opacity-100'
						: 'pointer-events-none opacity-0'}"
				>
					<iframe
						class="size-full"
						src={promoSrc}
						title={t.promo}
						onload={() => (promoVisible = true)}
						allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
						referrerpolicy="strict-origin-when-cross-origin"
						allowfullscreen
					></iframe>
				</div>
			{/if}
		</div>

		<h1 class="mt-10 text-5xl font-bold tracking-[0.25em] text-iris-red uppercase sm:text-6xl">
			Īris
		</h1>
		<!-- The band's tagline (same as on the logo), so it stays the same in both languages. -->
		<p class="mt-3 text-lg tracking-widest text-iris-grey uppercase">A tribute to the band Līve</p>

		<a
			href={resolve('/[[lang=lang]]/shows', { lang: langParam(lang) })}
			class="mt-8 inline-flex items-center rounded-lg bg-iris-red px-5 py-3 text-sm font-semibold text-iris-white transition hover:bg-iris-red-dark focus:ring-2 focus:ring-iris-red focus:ring-offset-2 focus:ring-offset-iris-black focus:outline-none"
		>
			{t.button}
		</a>
	</div>
</section>
