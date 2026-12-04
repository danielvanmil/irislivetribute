<script lang="ts">
	// Old-movie overlay for the logo: a sepia tint, vignette, film grain, flicker, scratches and
	// dust over the whole logo, with a soft, flickering countdown number in the eye (the pupil
	// sits in the middle of the logo).
	// The parent places it on top of the logo, the same size as the promo video (16:9, full width),
	// centred on the logo so the number sits in the eye. It fades in slowly when it appears.
	// Only the countdown is clickable: it starts the video right away.
	let {
		seconds,
		hidden = false,
		label,
		onclick
	}: { seconds: number; hidden?: boolean; label: string; onclick: () => void } = $props();
</script>

<div
	class="overlay pointer-events-none relative aspect-video w-full overflow-hidden rounded-xl transition-opacity duration-[2000ms] motion-reduce:transition-none {hidden
		? 'opacity-0'
		: 'opacity-100'}"
>
	<!-- Old-film layers over the whole logo. -->
	<span class="tint absolute inset-0" aria-hidden="true"></span>
	<span class="vignette absolute inset-0" aria-hidden="true"></span>
	<span class="grain absolute inset-0" aria-hidden="true"></span>
	<span class="dust absolute inset-0" aria-hidden="true"></span>
	<span class="scratch scratch-a absolute inset-y-0" aria-hidden="true"></span>
	<span class="scratch scratch-b absolute inset-y-0" aria-hidden="true"></span>
	<span class="flash absolute inset-0" aria-hidden="true"></span>

	<div class="absolute inset-0 flex items-center justify-center">
		<button
			type="button"
			{onclick}
			aria-label={label}
			class="film relative aspect-square w-[30%] max-w-36 cursor-pointer rounded-full mix-blend-screen transition-opacity duration-[2000ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-iris-red motion-reduce:transition-none {hidden
				? 'pointer-events-none opacity-0'
				: 'pointer-events-auto opacity-45 hover:opacity-70'}"
		>
			<span
				class="digit absolute inset-0 flex items-center justify-center font-bold text-iris-white tabular-nums"
				aria-hidden="true"
			>
				{seconds}
			</span>
		</button>
	</div>
</div>

<style>
	/* Slow, gradual fade-in of the whole overlay when it appears. */
	.overlay {
		animation: fade-in 3s ease-in-out;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	/* Washes the logo underneath in a faded, slightly warm old-film tone. */
	.tint {
		backdrop-filter: sepia(0.45) contrast(1.1) brightness(0.92) saturate(0.8);
	}

	.vignette {
		background: radial-gradient(ellipse at center, transparent 50%, rgb(0 0 0 / 0.6) 100%);
	}

	/* Projector flicker: a faint light pulse over the whole picture. */
	.flash {
		background: rgb(255 240 220);
		opacity: 0;
		animation: flash 0.3s steps(1) infinite;
	}

	/* Vertical scratches that jump around, like damaged film. */
	.scratch {
		width: 1px;
		background: linear-gradient(
			transparent,
			rgb(255 255 255 / 0.35) 20%,
			rgb(255 255 255 / 0.2) 70%,
			transparent
		);
	}
	.scratch-a {
		animation: scratch-a 1.7s steps(1) infinite;
	}
	.scratch-b {
		animation: scratch-b 2.3s steps(1) infinite;
	}

	/* A few specks of dust that pop up in different places. */
	.dust {
		background-image:
			radial-gradient(circle, rgb(255 255 255 / 0.5) 0 1px, transparent 1.5px),
			radial-gradient(circle, rgb(0 0 0 / 0.7) 0 1.5px, transparent 2px),
			radial-gradient(circle, rgb(255 255 255 / 0.4) 0 1px, transparent 1.5px);
		background-size:
			173px 211px,
			247px 191px,
			131px 277px;
		mix-blend-mode: screen;
		animation: dust 0.6s steps(1) infinite;
	}

	/* Keeps flickering like an old projector. */
	.film {
		animation: flicker 0.25s steps(2) infinite;
	}

	.digit {
		font-size: clamp(2.5rem, 10vw, 5rem);
		line-height: 1;
		filter: blur(0.6px);
		text-shadow:
			0 0 2px rgb(255 255 255 / 0.8),
			0 0 10px rgb(255 255 255 / 0.35),
			1px 0 0 rgb(255 255 255 / 0.25);
		animation: jitter 0.18s steps(1) infinite;
	}

	/* Static noise from an SVG turbulence filter, shifted around to look like moving grain. */
	.grain {
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
		opacity: 0.22;
		mix-blend-mode: screen;
		animation: grain 0.4s steps(4) infinite;
	}

	@keyframes flicker {
		0% {
			filter: brightness(1);
		}
		50% {
			filter: brightness(0.82);
		}
	}

	@keyframes jitter {
		0% {
			transform: translate(0, 0);
		}
		25% {
			transform: translate(0.6px, -0.4px);
		}
		50% {
			transform: translate(-0.5px, 0.3px);
		}
		75% {
			transform: translate(0.3px, 0.6px);
		}
	}

	@keyframes grain {
		0% {
			background-position: 0 0;
		}
		25% {
			background-position: -30px 20px;
		}
		50% {
			background-position: 25px -35px;
		}
		75% {
			background-position: -15px -10px;
		}
	}

	@keyframes flash {
		0% {
			opacity: 0;
		}
		33% {
			opacity: 0.04;
		}
		66% {
			opacity: 0.015;
		}
	}

	@keyframes scratch-a {
		0% {
			left: 22%;
			opacity: 1;
		}
		30% {
			left: 61%;
			opacity: 0;
		}
		55% {
			left: 74%;
			opacity: 0.8;
		}
		80% {
			left: 35%;
			opacity: 0;
		}
	}

	@keyframes scratch-b {
		0% {
			left: 83%;
			opacity: 0;
		}
		40% {
			left: 12%;
			opacity: 0.7;
		}
		60% {
			left: 47%;
			opacity: 0;
		}
	}

	@keyframes dust {
		0% {
			background-position:
				10px 40px,
				80px 5px,
				50px 120px;
		}
		33% {
			background-position:
				95px 150px,
				20px 60px,
				110px 30px;
		}
		66% {
			background-position:
				40px 90px,
				160px 130px,
				5px 210px;
		}
	}

	/* Reduced motion: keep the old-film look and the ticking number, drop all the movement. */
	@media (prefers-reduced-motion: reduce) {
		.overlay,
		.film,
		.digit,
		.grain,
		.flash,
		.dust {
			animation: none;
		}
		.scratch {
			display: none;
		}
	}
</style>
