package io.cbnventures.brandedshortlinks.data

import java.net.URI
import java.net.URISyntaxException
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * Tracker Field Kind.
 *
 * How the Worker sends a tracker field back.
 *
 * @since 2.3.0
 */
public enum class TrackerFieldKind {
    /**
     * Tracker Field Kind - Plain.
     *
     * Sent back in full, such as a Measurement ID.
     *
     * @since 2.3.0
     */
    Plain,

    /**
     * Tracker Field Kind - URL.
     *
     * Sent back only as set or not set, because a URL can hide a secret.
     *
     * @since 2.3.0
     */
    Url,

    /**
     * Tracker Field Kind - Secret.
     *
     * Sent back only as set or not set, with the last four characters of a
     * long secret.
     *
     * @since 2.3.0
     */
    Secret,
}

/**
 * Tracker Field.
 *
 * One field of a tracker type, labeled as the CLI prompts for it.
 *
 * @since 2.3.0
 */
public data class TrackerField(
    /**
     * Tracker Field - Key.
     *
     * The JSON key, such as "measurement_id".
     *
     * @since 2.3.0
     */
    public val key: String,

    /**
     * Tracker Field - Label.
     *
     * The CLI's prompt label, such as "Measurement ID".
     *
     * @since 2.3.0
     */
    public val label: String,

    /**
     * Tracker Field - Kind.
     *
     * How the Worker sends the field back.
     *
     * @since 2.3.0
     */
    public val kind: TrackerFieldKind,

    /**
     * Tracker Field - Is Required.
     *
     * Whether the field must be filled in.
     *
     * @since 2.3.0
     */
    public val isRequired: Boolean,

    /**
     * Tracker Field - Required Prefix.
     *
     * A prefix the value must start with, such as "tk_", or null.
     *
     * @since 2.3.0
     */
    public val requiredPrefix: String? = null,
) {
    /**
     * Tracker Field - Is Masked.
     *
     * Reports whether the Worker sends the field back only as set or not
     * set.
     *
     * @since 2.3.0
     */
    public val isMasked: Boolean
        get() = this.kind != TrackerFieldKind.Plain

    /**
     * Tracker Field - Issue.
     *
     * Names the problem with a typed value, or null when it can be sent.
     *
     * @param value - Value.
     *
     * @return TrackerFieldIssue?
     *
     * @since 2.3.0
     */
    public fun issue(value: String): TrackerFieldIssue? {
        val trimmedValue = value.trim()

        if (trimmedValue.isEmpty()) {
            if (this.isRequired) {
                return TrackerFieldIssue.Required(this.label)
            }

            return null
        }

        if (this.kind == TrackerFieldKind.Url && !isHttpsUrl(trimmedValue)) {
            return TrackerFieldIssue.NeedsPrefix(this.label, "https://")
        }

        val currentRequiredPrefix = this.requiredPrefix

        if (currentRequiredPrefix != null && !trimmedValue.startsWith(currentRequiredPrefix)) {
            return TrackerFieldIssue.NeedsPrefix(this.label, currentRequiredPrefix)
        }

        return null
    }

    /**
     * Tracker Field - Companion.
     *
     * Holds the HTTPS check URL fields use.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Tracker Field - Is HTTPS URL.
         *
         * Reports whether a value is an "https://" address with a host.
         *
         * @param value - Value.
         *
         * @return Boolean
         *
         * @since 2.3.0
         */
        public fun isHttpsUrl(value: String): Boolean {
            if (!value.startsWith("https://")) {
                return false
            }

            val valueUri = try {
                URI(value)
            } catch (exception: URISyntaxException) {
                return false
            }

            val valueHost = valueUri.host

            return valueHost != null && valueHost.isNotEmpty()
        }
    }
}

/**
 * Tracker Field Issue.
 *
 * The problems the tracker editor names, worded like the CLI's checks.
 *
 * @since 2.3.0
 */
public sealed interface TrackerFieldIssue {
    /**
     * Tracker Field Issue - Name Required.
     *
     * The tracker name is empty.
     *
     * @since 2.3.0
     */
    public data object NameRequired : TrackerFieldIssue

    /**
     * Tracker Field Issue - Required.
     *
     * A required field is empty.
     *
     * @since 2.3.0
     */
    public data class Required(
        /**
         * Tracker Field Issue - Required - Label.
         *
         * The field's label.
         *
         * @since 2.3.0
         */
        public val label: String,
    ) : TrackerFieldIssue

    /**
     * Tracker Field Issue - Needs Prefix.
     *
     * A field doesn't start with what it must, such as "https://".
     *
     * @since 2.3.0
     */
    public data class NeedsPrefix(
        /**
         * Tracker Field Issue - Needs Prefix - Label.
         *
         * The field's label.
         *
         * @since 2.3.0
         */
        public val label: String,

        /**
         * Tracker Field Issue - Needs Prefix - Prefix.
         *
         * What the value must start with.
         *
         * @since 2.3.0
         */
        public val prefix: String,
    ) : TrackerFieldIssue
}

/**
 * Tracker Type.
 *
 * The services a tracker can send clicks to, named as the CLI names them,
 * without the CLI's type code in brackets.
 *
 * @since 2.3.0
 */
public enum class TrackerType(
    /**
     * Tracker Type - Raw Value.
     *
     * The type as stored, such as "ga4".
     *
     * @since 2.3.0
     */
    public val rawValue: String,

    /**
     * Tracker Type - Title.
     *
     * The type name from the CLI's Tracker type menu, such as "Google
     * Analytics 4" for "Google Analytics 4 (ga4)".
     *
     * @since 2.3.0
     */
    public val title: String,
) {
    /**
     * Tracker Type - GA4.
     *
     * Google Analytics 4 Measurement Protocol.
     *
     * @since 2.3.0
     */
    Ga4("ga4", "Google Analytics 4"),

    /**
     * Tracker Type - Facebook.
     *
     * Facebook Pixel.
     *
     * @since 2.3.0
     */
    Facebook("facebook", "Facebook Pixel"),

    /**
     * Tracker Type - Ntfy.
     *
     * An ntfy topic.
     *
     * @since 2.3.0
     */
    Ntfy("ntfy", "ntfy"),

    /**
     * Tracker Type - Ntfy Reverse Proxy.
     *
     * A reverse proxy for ntfy.
     *
     * @since 2.3.0
     */
    NtfyReverseProxy("ntfy-reverse-proxy", "Reverse Proxy for ntfy"),

    /**
     * Tracker Type - Plain Text.
     *
     * A plain-text webhook.
     *
     * @since 2.3.0
     */
    PlainText("plain-text", "Plain Text"),

    /**
     * Tracker Type - PostHog.
     *
     * PostHog capture.
     *
     * @since 2.3.0
     */
    Posthog("posthog", "PostHog");

    /**
     * Tracker Type - Fields.
     *
     * The type's fields in the CLI's prompt order.
     *
     * @since 2.3.0
     */
    public val fields: List<TrackerField>
        get() {
            return when (this) {
                Ga4 -> {
                    listOf(
                        TrackerField(key = "measurement_id", label = "Measurement ID", kind = TrackerFieldKind.Plain, isRequired = true),
                        TrackerField(key = "api_secret", label = "API Secret", kind = TrackerFieldKind.Secret, isRequired = true),
                    )
                }

                Facebook -> {
                    listOf(
                        TrackerField(key = "pixel_id", label = "Pixel ID", kind = TrackerFieldKind.Plain, isRequired = true),
                    )
                }

                Ntfy -> {
                    listOf(
                        TrackerField(key = "server", label = "Server URL", kind = TrackerFieldKind.Url, isRequired = true),
                        TrackerField(key = "topic", label = "Topic", kind = TrackerFieldKind.Plain, isRequired = true),
                        TrackerField(key = "token", label = "Token", kind = TrackerFieldKind.Secret, isRequired = true, requiredPrefix = "tk_"),
                    )
                }

                NtfyReverseProxy -> {
                    listOf(
                        TrackerField(key = "url", label = "URL", kind = TrackerFieldKind.Url, isRequired = true),
                        TrackerField(key = "token", label = "Token", kind = TrackerFieldKind.Secret, isRequired = false),
                    )
                }

                PlainText -> {
                    listOf(
                        TrackerField(key = "url", label = "URL", kind = TrackerFieldKind.Url, isRequired = true),
                        TrackerField(key = "token", label = "Token", kind = TrackerFieldKind.Secret, isRequired = false),
                    )
                }

                else -> {
                    listOf(
                        TrackerField(key = "host", label = "Host URL", kind = TrackerFieldKind.Url, isRequired = true),
                        TrackerField(key = "api_key", label = "API Key", kind = TrackerFieldKind.Secret, isRequired = true),
                    )
                }
            }
        }

    /**
     * Tracker Type - Companion.
     *
     * Reads a type from its raw value.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Tracker Type - From Raw Value.
         *
         * Returns the type for a raw value, or null when this build doesn't
         * know it.
         *
         * @param rawValue - Raw value.
         *
         * @return TrackerType?
         *
         * @since 2.3.0
         */
        public fun fromRawValue(rawValue: String): TrackerType? {
            return entries.find { trackerType -> trackerType.rawValue == rawValue }
        }

        /**
         * Tracker Type - Title For Raw Type.
         *
         * Returns the type name for a stored tracker, or the raw type when
         * this build doesn't know it.
         *
         * @param rawType - Raw type.
         *
         * @return String
         *
         * @since 2.3.0
         */
        public fun titleForRawType(rawType: String): String {
            val trackerType = fromRawValue(rawType)

            if (trackerType == null) {
                return rawType
            }

            return trackerType.title
        }
    }
}

/**
 * Tracker Stored Value.
 *
 * How the Worker answers a URL or secret field: whether a value is stored,
 * and the last four characters of a long secret.
 *
 * @since 2.3.0
 */
public data class TrackerStoredValue(
    /**
     * Tracker Stored Value - Is Set.
     *
     * Whether a value is stored.
     *
     * @since 2.3.0
     */
    public val isSet: Boolean,

    /**
     * Tracker Stored Value - Hint.
     *
     * The last four characters with a leading ellipsis, such as "…1a2b",
     * sent only for secrets of 12 or more characters.
     *
     * @since 2.3.0
     */
    public val hint: String? = null,
)

/**
 * Deployment Tracker.
 *
 * One tracker from GET "/__bsl/v2/trackers". Plain fields come back in
 * full; URL and secret fields only as set or not set.
 *
 * @since 2.3.0
 */
public data class DeploymentTracker(
    /**
     * Deployment Tracker - ID.
     *
     * The random ID used to change or delete the tracker.
     *
     * @since 2.3.0
     */
    public val id: String,

    /**
     * Deployment Tracker - ETag.
     *
     * The tracker's version, sent back in If-Match.
     *
     * @since 2.3.0
     */
    public val etag: String,

    /**
     * Deployment Tracker - Name.
     *
     * The tracker's name, unique per Worker.
     *
     * @since 2.3.0
     */
    public val name: String,

    /**
     * Deployment Tracker - Raw Type.
     *
     * The tracker type as stored, such as "ga4".
     *
     * @since 2.3.0
     */
    public val rawType: String,

    /**
     * Deployment Tracker - Plain Values.
     *
     * Plain fields by JSON key.
     *
     * @since 2.3.0
     */
    public val plainValues: Map<String, String>,

    /**
     * Deployment Tracker - Stored Values.
     *
     * URL and secret fields by JSON key, as set or not set.
     *
     * @since 2.3.0
     */
    public val storedValues: Map<String, TrackerStoredValue>,
) {
    /**
     * Deployment Tracker - Type.
     *
     * The tracker's type, or null when this build doesn't know it.
     *
     * @since 2.3.0
     */
    public val type: TrackerType?
        get() = TrackerType.fromRawValue(this.rawType)

    /**
     * Deployment Tracker - Type Title.
     *
     * The type name for the tracker's row.
     *
     * @since 2.3.0
     */
    public val typeTitle: String
        get() = TrackerType.titleForRawType(this.rawType)

    /**
     * Deployment Tracker - Companion.
     *
     * Reads a tracker from the Worker's JSON.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Deployment Tracker - From JSON.
         *
         * Reads the fixed fields, then only the fields of the tracker's type;
         * anything else the Worker sends is ignored.
         *
         * @param element - Element.
         *
         * @return DeploymentTracker
         *
         * @throws IllegalArgumentException When a fixed field is missing.
         *
         * @since 2.3.0
         */
        public fun fromJson(element: JsonElement): DeploymentTracker {
            val trackerObject = element.jsonObject
            val rawType = requiredString(trackerObject, "type")
            val trackerType = TrackerType.fromRawValue(rawType)
            val trackerFields = if (trackerType == null) emptyList() else trackerType.fields
            val plainValues = mutableMapOf<String, String>()
            val storedValues = mutableMapOf<String, TrackerStoredValue>()

            for (trackerField in trackerFields) {
                val fieldElement = trackerObject[trackerField.key]

                if (fieldElement == null) {
                    continue
                }

                if (trackerField.isMasked) {
                    if (fieldElement !is JsonObject) {
                        continue
                    }

                    val setElement = fieldElement["set"]
                    val hintElement = fieldElement["hint"]
                    val isSet = if (setElement is JsonPrimitive) setElement.booleanOrNull ?: false else false
                    val hint = if (hintElement is JsonPrimitive) hintElement.contentOrNull else null

                    storedValues[trackerField.key] = TrackerStoredValue(isSet = isSet, hint = hint)
                } else if (fieldElement is JsonPrimitive) {
                    val plainValue = fieldElement.contentOrNull

                    if (plainValue != null) {
                        plainValues[trackerField.key] = plainValue
                    }
                }
            }

            return DeploymentTracker(
                id = requiredString(trackerObject, "id"),
                etag = requiredString(trackerObject, "etag"),
                name = requiredString(trackerObject, "name"),
                rawType = rawType,
                plainValues = plainValues.toMap(),
                storedValues = storedValues.toMap(),
            )
        }

        /**
         * Deployment Tracker - Required String.
         *
         * Reads a string field that must be there.
         *
         * @param trackerObject - Tracker object.
         * @param key - Key.
         *
         * @return String
         *
         * @throws IllegalArgumentException When the field is missing.
         *
         * @private
         * @since 2.3.0
         */
        private fun requiredString(trackerObject: JsonObject, key: String): String {
            val fieldElement = trackerObject[key]

            if (fieldElement == null) {
                throw IllegalArgumentException("Missing \"$key\".")
            }

            return fieldElement.jsonPrimitive.content
        }
    }
}

/**
 * Tracker Draft.
 *
 * The fields of the tracker editor. A stored URL or secret is kept unless
 * the person chooses Replace, so the app never needs to know it.
 *
 * @since 2.3.0
 */
public data class TrackerDraft(
    /**
     * Tracker Draft - Type.
     *
     * The tracker type picked.
     *
     * @since 2.3.0
     */
    public val type: TrackerType = TrackerType.Ga4,

    /**
     * Tracker Draft - Name.
     *
     * The tracker name as typed.
     *
     * @since 2.3.0
     */
    public val name: String = "",

    /**
     * Tracker Draft - Values.
     *
     * Typed values by JSON key.
     *
     * @since 2.3.0
     */
    public val values: Map<String, String> = emptyMap(),

    /**
     * Tracker Draft - Replacing.
     *
     * Keys of stored URL and secret fields the person chose to replace.
     *
     * @since 2.3.0
     */
    public val replacing: Set<String> = emptySet(),

    /**
     * Tracker Draft - Original.
     *
     * The tracker being edited, or null for a new tracker.
     *
     * @since 2.3.0
     */
    public val original: DeploymentTracker? = null,
) {
    /**
     * Tracker Draft - Keeps Stored Value.
     *
     * Reports whether a field still holds the value stored on the Worker:
     * the type hasn't changed, a value is stored, and Replace wasn't chosen.
     *
     * @param field - Field.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun keepsStoredValue(field: TrackerField): Boolean {
        val currentOriginal = this.original

        if (!field.isMasked || currentOriginal == null || currentOriginal.rawType != this.type.rawValue) {
            return false
        }

        val storedValue = currentOriginal.storedValues[field.key]

        if (storedValue == null || !storedValue.isSet) {
            return false
        }

        return !this.replacing.contains(field.key)
    }

    /**
     * Tracker Draft - Stored Value.
     *
     * What the Worker said about a kept field, for its "Saved" label, or null
     * when the field isn't kept.
     *
     * @param field - Field.
     *
     * @return TrackerStoredValue?
     *
     * @since 2.3.0
     */
    public fun storedValue(field: TrackerField): TrackerStoredValue? {
        val currentOriginal = this.original

        if (!this.keepsStoredValue(field) || currentOriginal == null) {
            return null
        }

        return currentOriginal.storedValues[field.key]
    }

    /**
     * Tracker Draft - With Type.
     *
     * Switches the draft to another type, as the Apple app and the CLI allow
     * for an existing tracker. The name stays and every field of the new
     * type starts empty; switching back to the stored type brings its fields
     * and kept secrets back, so the form shows no changes.
     *
     * @param newType - New type.
     *
     * @return TrackerDraft
     *
     * @since 2.3.0
     */
    public fun withType(newType: TrackerType): TrackerDraft {
        val currentOriginal = this.original

        if (currentOriginal != null && currentOriginal.rawType == newType.rawValue) {
            return this.copy(type = newType, values = currentOriginal.plainValues, replacing = emptySet())
        }

        return this.copy(type = newType, values = emptyMap(), replacing = emptySet())
    }

    /**
     * Tracker Draft - Issue.
     *
     * The first problem in reading order, or null when the draft can be
     * sent.
     *
     * @since 2.3.0
     */
    public val issue: TrackerFieldIssue?
        get() {
            if (this.name.trim().isEmpty()) {
                return TrackerFieldIssue.NameRequired
            }

            for (trackerField in this.type.fields) {
                if (this.keepsStoredValue(trackerField)) {
                    continue
                }

                val fieldValue = this.values[trackerField.key] ?: ""
                val fieldIssue = trackerField.issue(fieldValue)

                if (fieldIssue != null) {
                    return fieldIssue
                }
            }

            return null
        }

    /**
     * Tracker Draft - Request Body.
     *
     * The JSON fields a create or change sends. Kept URLs and secrets are
     * left out, so the Worker keeps them; empty optional fields are left out.
     *
     * @since 2.3.0
     */
    public val requestBody: JsonObject
        get() {
            val bodyFields = mutableMapOf<String, JsonElement>(
                "name" to JsonPrimitive(this.name.trim()),
                "type" to JsonPrimitive(this.type.rawValue),
            )

            for (trackerField in this.type.fields) {
                if (this.keepsStoredValue(trackerField)) {
                    continue
                }

                val fieldValue = this.values[trackerField.key] ?: ""
                val trimmedValue = fieldValue.trim()

                if (trimmedValue.isEmpty()) {
                    continue
                }

                bodyFields[trackerField.key] = JsonPrimitive(trimmedValue)
            }

            return JsonObject(bodyFields.toMap())
        }

    /**
     * Tracker Draft - To String.
     *
     * Leaves the typed values out of the text form so a secret, such as an
     * API secret or a token, never shows up in logs or crash reports.
     *
     * @return String
     *
     * @since 2.3.0
     */
    public override fun toString(): String {
        return "TrackerDraft(type=${this.type}, name=${this.name}, valueKeys=${this.values.keys}, replacing=${this.replacing})"
    }

    /**
     * Tracker Draft - Companion.
     *
     * Starts a draft for an existing tracker.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Tracker Draft - From Tracker.
         *
         * Starts a draft holding a tracker's name, type, and plain fields.
         *
         * @param tracker - Tracker.
         *
         * @return TrackerDraft
         *
         * @since 2.3.0
         */
        public fun fromTracker(tracker: DeploymentTracker): TrackerDraft {
            return TrackerDraft(
                type = tracker.type ?: TrackerType.Ga4,
                name = tracker.name,
                values = tracker.plainValues,
                original = tracker,
            )
        }
    }
}
