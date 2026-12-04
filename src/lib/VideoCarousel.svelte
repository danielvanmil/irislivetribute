<script lang="ts">
	// Video carousel for a whole YouTube playlist, fetched in the browser at runtime.
	// Same controls as PhotoSlider (swipe/scroll, arrow buttons, keyboard arrows, thumbnail
	// strip). Slides show the YouTube thumbnail; the player iframe only loads after a click,
	// so the page doesn't load an iframe for every video in the playlist.
	//
	// Mobile: the carousel runs edge to edge (the parent gives it the full screen width), and
	// the previous/next buttons sit below the video instead of on top of it, so they never
	// cover YouTube's own controls.
	import { fetchPlaylistApi, type Video } from '#lib/videos.ts';

	type Text = { browse: string; of: string; previous: string; next: string; play: string };
	const english: Text = {
		browse: 'use the arrow keys to browse',
		of: 'of',
		previous: 'Previous video',
		next: 'Next video',
		play: 'Play'
	};

	let {
		playlistId,
		label,
		text = english
	}: { playlistId: string; label: string; text?: Text } = $props();

	let videos = $state<Video[]>([]);
	let failed = $state(false);
	let current = $state(0);
	let playing = $state<string | null>(null);

	let track = $state<HTMLDivElement>();
	let thumbs = $state<HTMLDivElement>();

	$effect(() => {
		fetchPlaylistApi(playlistId)
			.then((fresh) => {
				videos = fresh;
				failed = fresh.length === 0;
			})
			.catch((err) => {
				console.warn(`Could not load YouTube playlist ${playlistId}:`, err);
				failed = true;
			});
	});

	const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

	function go(index: number) {
		if (!track) return;
		const i = (index + videos.length) % videos.length;
		track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
	}

	function onScroll() {
		if (!track) return;
		const i = Math.round(track.scrollLeft / track.clientWidth);
		if (i !== current) {
			current = i;
			playing = null; // stop the video once it's swiped out of view
		}
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			go(current + 1);
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			go(current - 1);
		}
	}

	// Stay on the same slide when the width changes (e.g. rotating a phone).
	$effect(() => {
		const el = track;
		if (!el) return;
		const observer = new ResizeObserver(() => {
			el.scrollTo({ left: current * el.clientWidth, behavior: 'instant' });
		});
		observer.observe(el);
		return () => observer.disconnect();
	});

	// Keep the active thumbnail in view (scrolls only the strip, never the page).
	$effect(() => {
		const thumb = thumbs?.children[current] as HTMLElement | undefined;
		if (!thumbs || !thumb) return;
		thumbs.scrollTo({
			left: thumb.offsetLeft - thumbs.clientWidth / 2 + thumb.clientWidth / 2,
			behavior: 'smooth'
		});
	});

	const arrows = $derived([
		{ dir: -1, name: text.previous, d: 'm15 18-6-6 6-6' },
		{ dir: 1, name: text.next, d: 'm9 18 6-6-6-6' }
	]);
</script>

{#snippet arrow(button: { dir: number; name: string; d: string }, extra: string)}
	<button
		type="button"
		aria-label={button.name}
		onclick={() => go(current + button.dir)}
		class="flex size-11 shrink-0 items-center justify-center rounded-full border border-iris-line bg-iris-black/70 text-iris-white backdrop-blur transition hover:border-iris-red hover:text-iris-red {extra}"
	>
		<svg
			class="size-5"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d={button.d} />
		</svg>
	</button>
{/snippet}

{#if failed}
	<!-- API unavailable: fall back to YouTube's own playlist player. -->
	<div
		class="aspect-video overflow-hidden border-y border-iris-line bg-iris-black sm:rounded-xl sm:border"
	>
		<iframe
			class="size-full"
			src="https://www.youtube-nocookie.com/embed/videoseries?list={playlistId}"
			title={label}
			allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
			referrerpolicy="strict-origin-when-cross-origin"
			allowfullscreen
		></iframe>
	</div>
{:else if videos.length === 0}
	<!-- Loading placeholder, same size as the carousel so the page doesn't jump. -->
	<div
		class="aspect-video animate-pulse border-y border-iris-line bg-iris-black sm:rounded-xl sm:border"
	></div>
{:else}
	<div role="region" aria-roledescription="carousel" aria-label={label}>
		<div
			class="group relative overflow-hidden border-y border-iris-line bg-iris-black sm:rounded-xl sm:border"
		>
			<!-- Focusable scroll area so keyboard users can browse with the arrow keys. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				bind:this={track}
				onscroll={onScroll}
				onkeydown={onKey}
				role="group"
				tabindex="0"
				aria-label="{label}: {text.browse}"
				class="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-iris-red focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
			>
				{#each videos as video, i (video.id)}
					<div
						class="aspect-video w-full shrink-0 snap-center snap-always"
						role="group"
						aria-roledescription="slide"
						aria-label="{i + 1} {text.of} {videos.length}: {video.title}"
					>
						{#if playing === video.id}
							<iframe
								class="size-full"
								src="https://www.youtube-nocookie.com/embed/{video.id}?autoplay=1&playsinline=1"
								title={video.title}
								allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
								referrerpolicy="strict-origin-when-cross-origin"
								allowfullscreen
							></iframe>
						{:else}
							<button
								type="button"
								aria-label="{text.play}: {video.title}"
								onclick={() => (playing = video.id)}
								class="group/play relative block size-full"
							>
								<img
									src={thumbnail(video.id)}
									alt=""
									loading={i === 0 ? 'eager' : 'lazy'}
									decoding="async"
									class="size-full object-cover"
								/>
								<span
									class="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-iris-red/90 text-iris-white shadow-lg transition group-hover/play:scale-110 sm:size-20"
									aria-hidden="true"
								>
									<svg class="ml-1 size-6 sm:size-9" viewBox="0 0 24 24" fill="currentColor">
										<path d="M8 5v14l11-7z" />
									</svg>
								</span>
							</button>
						{/if}
					</div>
				{/each}
			</div>

			<!-- Overlay arrows on larger screens only; on phones they'd cover the video. -->
			{#each arrows as button (button.dir)}
				{@render arrow(
					button,
					`absolute top-1/2 -translate-y-1/2 ${button.dir < 0 ? 'left-3' : 'right-3'} max-sm:hidden sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100`
				)}
			{/each}

			<!-- Hidden while playing so it doesn't cover YouTube's own buttons. -->
			{#if !playing}
				<p
					class="absolute top-2 right-2 rounded-full bg-iris-black/70 px-3 py-1 text-xs font-semibold tracking-widest text-iris-white backdrop-blur sm:top-3 sm:right-3"
				>
					{current + 1} / {videos.length}
				</p>
			{/if}
		</div>

		<!-- Title row; on phones it also holds the previous/next buttons. -->
		<div class="mt-3 flex items-center gap-3 px-4 sm:px-0">
			{@render arrow(arrows[0], 'sm:hidden')}
			<p class="min-w-0 flex-1 text-center font-semibold text-iris-white sm:text-left">
				<span class="line-clamp-2">{videos[current]?.title}</span>
				<span
					class="text-xs font-normal tracking-widest text-iris-grey sm:hidden"
					aria-live="polite"
				>
					{current + 1} / {videos.length}
				</span>
			</p>
			{@render arrow(arrows[1], 'sm:hidden')}
		</div>

		<div
			bind:this={thumbs}
			class="mt-3 flex scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:px-0 [&::-webkit-scrollbar]:hidden"
		>
			{#each videos as video, i (video.id)}
				<button
					type="button"
					aria-label="{i + 1}: {video.title}"
					aria-current={i === current ? 'true' : undefined}
					onclick={() => go(i)}
					class="aspect-video w-24 shrink-0 overflow-hidden rounded-lg border-2 transition sm:w-36 {i ===
					current
						? 'border-iris-red opacity-100'
						: 'border-transparent opacity-50 hover:opacity-100'}"
				>
					<img
						src={thumbnail(video.id)}
						alt=""
						loading="lazy"
						decoding="async"
						class="size-full object-cover"
					/>
				</button>
			{/each}
		</div>
	</div>
{/if}
