package io.cbnventures.brandedshortlinks.ui.settings

import android.view.HapticFeedbackConstants
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.cbnventures.brandedshortlinks.R
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Branding Section.
 *
 * Shows the app mark, name, and maker line at the bottom of Settings; tapping
 * the mark bounces it and bursts emoji in three waves like the iOS app.
 *
 * @param onBurst - On burst.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandingSection(onBurst: (Offset) -> Unit) {
    val coroutineScope = rememberCoroutineScope()
    val bounceScale = remember { Animatable(1f) }
    var markCenter by remember { mutableStateOf(Offset.Zero) }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 23.dp, bottom = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .padding(top = 16.dp)
                .size(72.dp)
                .onGloballyPositioned { coordinates ->
                    val markBounds = coordinates.boundsInRoot()

                    markCenter = markBounds.center
                }
                .graphicsLayer {
                    scaleX = bounceScale.value
                    scaleY = bounceScale.value
                }
                .clip(RoundedCornerShape(18.dp))
                .clickable(role = Role.Image, onClickLabel = stringResource(R.string.brand_mark_action)) {
                    coroutineScope.launch {
                        bounceScale.animateTo(1.25f, spring(dampingRatio = 0.2f, stiffness = 400f))
                    }

                    coroutineScope.launch {
                        delay(BOUNCE_RETURN_DELAY_MILLISECONDS)

                        bounceScale.animateTo(1f, spring(dampingRatio = 0.3f, stiffness = 300f))
                    }

                    onBurst(markCenter)
                },
            contentAlignment = Alignment.Center,
        ) {
            Image(
                modifier = Modifier.fillMaxSize(),
                painter = painterResource(R.drawable.ic_launcher_background),
                contentDescription = null,
                contentScale = ContentScale.Crop,
            )

            Image(
                modifier = Modifier.requiredSize(108.dp),
                painter = painterResource(R.drawable.ic_launcher_foreground),
                contentDescription = null,
            )
        }

        Text(
            text = stringResource(R.string.brand_name),
            fontWeight = FontWeight.SemiBold,
            style = MaterialTheme.typography.titleMedium,
        )

        Text(
            text = stringResource(R.string.brand_creator),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodySmall,
        )
    }
}

/**
 * Boot Burst State.
 *
 * Holds the live emoji particles for the Settings screen and spawns the
 * three timed waves, each with a heavy haptic tap.
 *
 * @since 2.2.0
 */
public class BootBurstState {
    /**
     * Boot Burst State - Particles.
     *
     * Lists every particle still on screen; waves add to it and remove their
     * own particles once they fade out.
     *
     * @since 2.2.0
     */
    public val particles: SnapshotStateList<BootParticle> = mutableStateListOf()

    /**
     * Boot Burst State - Origin.
     *
     * Holds the mark's center in root coordinates, where every particle of
     * the latest burst starts.
     *
     * @since 2.2.0
     */
    public var origin: Offset by mutableStateOf(Offset.Zero)

    /**
     * Boot Burst State - Next Particle ID.
     *
     * Counts up so every particle gets a unique ID for removal after its
     * wave ends.
     *
     * @private
     * @since 2.2.0
     */
    private var nextParticleId: Long = 0

    /**
     * Boot Burst State - Burst.
     *
     * Spawns three waves 180 ms apart that widen and speed up, then clears
     * them after 3.5 seconds like the iOS animation.
     *
     * @param origin - Origin.
     * @param performHaptic - Perform haptic.
     *
     * @since 2.2.0
     */
    public suspend fun burst(origin: Offset, performHaptic: () -> Unit) {
        val spawnedIds = mutableListOf<Long>()

        this.origin = origin

        spawnedIds.addAll(this.spawnWave(14, 70.0, 110.0, 500.0, 800.0))

        performHaptic()

        delay(WAVE_INTERVAL_MILLISECONDS)

        spawnedIds.addAll(this.spawnWave(18, 40.0, 140.0, 550.0, 900.0))

        performHaptic()

        delay(WAVE_INTERVAL_MILLISECONDS)

        spawnedIds.addAll(this.spawnWave(24, 15.0, 165.0, 600.0, 1_000.0))

        performHaptic()

        delay(CLEANUP_DELAY_MILLISECONDS)

        this.particles.removeAll { particle -> spawnedIds.contains(particle.id) }
    }

    /**
     * Boot Burst State - Spawn Wave.
     *
     * Adds one wave of particles with random angles, speeds, sizes, spins,
     * and emoji, all starting on the current frame.
     *
     * @param count - Count.
     * @param angleMinimum - Angle minimum.
     * @param angleMaximum - Angle maximum.
     * @param speedMinimum - Speed minimum.
     * @param speedMaximum - Speed maximum.
     *
     * @return List<Long>
     *
     * @private
     * @since 2.2.0
     */
    private suspend fun spawnWave(
        count: Int,
        angleMinimum: Double,
        angleMaximum: Double,
        speedMinimum: Double,
        speedMaximum: Double,
    ): List<Long> {
        val waveStartMillis = withFrameMillis { frameMillis -> frameMillis }
        val newParticles = mutableListOf<BootParticle>()

        for (index in 0 until count) {
            val angleDegrees = Random.nextDouble(angleMinimum, angleMaximum)
            val emojiIndex = Random.nextInt(BOOT_EMOJIS.size)

            this.nextParticleId += 1

            newParticles.add(
                BootParticle(
                    id = this.nextParticleId,
                    emoji = BOOT_EMOJIS[emojiIndex],
                    size = Random.nextDouble(16.0, 26.0).toFloat(),
                    speed = Random.nextDouble(speedMinimum, speedMaximum),
                    angle = angleDegrees * PI / 180.0,
                    rotation = Random.nextDouble(-360.0, 360.0).toFloat(),
                    startMillis = waveStartMillis,
                ),
            )
        }

        this.particles.addAll(newParticles)

        return newParticles.map { newParticle -> newParticle.id }
    }

    /**
     * Boot Burst State - Companion.
     *
     * Holds the timing and emoji set shared by every burst.
     *
     * @private
     * @since 2.2.0
     */
    private companion object {
        /**
         * Boot Burst State - Boot Emojis.
         *
         * Lists the emoji each particle picks from, the same set the iOS
         * Settings screen uses.
         *
         * @private
         * @since 2.2.0
         */
        private val BOOT_EMOJIS: List<String> = listOf(
            "👢",
            "🥾",
            "✨",
            "🌺",
            "💎",
            "🧸",
            "🎀",
        )

        /**
         * Boot Burst State - Wave Interval Milliseconds.
         *
         * Spaces the three waves 180 ms apart, matching the iOS timing.
         *
         * @private
         * @since 2.2.0
         */
        private const val WAVE_INTERVAL_MILLISECONDS: Long = 180

        /**
         * Boot Burst State - Cleanup Delay Milliseconds.
         *
         * Removes the burst's particles 3.5 seconds after the first wave,
         * counted from the start of the last wave here.
         *
         * @private
         * @since 2.2.0
         */
        private const val CLEANUP_DELAY_MILLISECONDS: Long = 3_140
    }
}

/**
 * Boot Particle.
 *
 * Describes one emoji thrown from the mark: where it heads, how fast, how
 * it spins, and when its wave started.
 *
 * @since 2.2.0
 */
public data class BootParticle(
    /**
     * Boot Particle - ID.
     *
     * Identifies the particle so its wave can remove exactly its own
     * particles.
     *
     * @since 2.2.0
     */
    public val id: Long,

    /**
     * Boot Particle - Emoji.
     *
     * Holds the emoji drawn for this particle.
     *
     * @since 2.2.0
     */
    public val emoji: String,

    /**
     * Boot Particle - Size.
     *
     * Holds the emoji size in scaled pixels, between 16 and 26 like the iOS
     * particles.
     *
     * @since 2.2.0
     */
    public val size: Float,

    /**
     * Boot Particle - Speed.
     *
     * Holds the launch speed in density-independent pixels per second.
     *
     * @since 2.2.0
     */
    public val speed: Double,

    /**
     * Boot Particle - Angle.
     *
     * Holds the launch direction in radians, measured counterclockwise from
     * the right.
     *
     * @since 2.2.0
     */
    public val angle: Double,

    /**
     * Boot Particle - Rotation.
     *
     * Holds how far the emoji spins, in degrees, over its two second
     * flight.
     *
     * @since 2.2.0
     */
    public val rotation: Float,

    /**
     * Boot Particle - Start Millis.
     *
     * Holds the frame time the particle's wave started, the zero point for
     * its flight path.
     *
     * @since 2.2.0
     */
    public val startMillis: Long,
)

/**
 * Boot Burst Overlay.
 *
 * Draws the flying emoji over the Settings screen without taking touches,
 * moving each along a thrown arc pulled down by gravity.
 *
 * @param burstState - Burst state.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun BootBurstOverlay(burstState: BootBurstState, modifier: Modifier = Modifier) {
    var overlayOrigin by remember { mutableStateOf(Offset.Zero) }
    var frameMillis by remember { mutableLongStateOf(0L) }
    val hasParticles = burstState.particles.isNotEmpty()

    LaunchedEffect(hasParticles) {
        while (hasParticles) {
            withFrameMillis { currentFrameMillis ->
                frameMillis = currentFrameMillis
            }
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .onGloballyPositioned { coordinates ->
                overlayOrigin = coordinates.positionInRoot()
            },
    ) {
        for (particle in burstState.particles) {
            val elapsedSeconds = (frameMillis - particle.startMillis).coerceAtLeast(0L) / 1_000.0
            val flightSeconds = min(elapsedSeconds, FLIGHT_SECONDS)
            val particleAlpha = particleOpacity(flightSeconds)
            val horizontalDistance = particle.speed * cos(particle.angle) * flightSeconds
            val verticalDistance = -(particle.speed * sin(particle.angle) * flightSeconds) + 0.5 * GRAVITY * flightSeconds * flightSeconds
            val particleRotation = particle.rotation * (flightSeconds / FLIGHT_SECONDS).toFloat()

            Text(
                modifier = Modifier.graphicsLayer {
                    val halfSize = particle.size.sp.toPx() / 2f

                    translationX = burstState.origin.x - overlayOrigin.x + horizontalDistance.dp.toPx() - halfSize
                    translationY = burstState.origin.y - overlayOrigin.y + verticalDistance.dp.toPx() - halfSize
                    rotationZ = particleRotation
                    alpha = particleAlpha
                },
                text = particle.emoji,
                fontSize = particle.size.sp,
            )
        }
    }
}

/**
 * Particle Opacity.
 *
 * Keeps a particle solid for the first 40 percent of its flight, then fades
 * it out with an ease-in curve over the rest.
 *
 * @param flightSeconds - Flight seconds.
 *
 * @return Float
 *
 * @private
 * @since 2.2.0
 */
private fun particleOpacity(flightSeconds: Double): Float {
    val fadeStartSeconds = FLIGHT_SECONDS * 0.4

    if (flightSeconds <= fadeStartSeconds) {
        return 1f
    }

    val fadeProgress = (flightSeconds - fadeStartSeconds) / (FLIGHT_SECONDS - fadeStartSeconds)
    val easedProgress = fadeProgress * fadeProgress

    return (1.0 - easedProgress).toFloat().coerceIn(0f, 1f)
}

/**
 * Remember Boot Haptic.
 *
 * Returns the firm tap that accompanies each wave, the Android stand-in for
 * a heavy impact on iOS.
 *
 * @return () -> Unit
 *
 * @since 2.2.0
 */
@Composable
public fun rememberBootHaptic(): () -> Unit {
    val view = LocalView.current

    return remember(view) {
        {
            view.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
        }
    }
}

/**
 * Bounce Return Delay Milliseconds.
 *
 * Waits 150 ms before springing the mark back to its normal size, like the
 * iOS bounce.
 *
 * @private
 * @since 2.2.0
 */
private const val BOUNCE_RETURN_DELAY_MILLISECONDS: Long = 150

/**
 * Flight Seconds.
 *
 * Lasts each particle's arc two seconds, after which it rests fully faded
 * until its wave is cleared.
 *
 * @private
 * @since 2.2.0
 */
private const val FLIGHT_SECONDS: Double = 2.0

/**
 * Gravity.
 *
 * Pulls particles down at 400 density-independent pixels per second
 * squared, the constant the iOS effect uses.
 *
 * @private
 * @since 2.2.0
 */
private const val GRAVITY: Double = 400.0
