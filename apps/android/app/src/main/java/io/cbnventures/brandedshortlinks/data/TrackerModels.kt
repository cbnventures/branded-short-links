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
 * @since UNRELEASED
 */
public enum class TrackerFieldKind {
    /**
     * Tracker Field Kind - Plain.
     *
     * Sent back in full, such as a Measurement ID.
     *
     * @since UNRELEASED
     */
    Plain,

    /**
     * Tracker Field Kind - URL.
     *
     * Sent back only as set or not set, because a URL can hide a secret.
     *
     * @since UNRELEASED
     */
    Url,

    /**
     * Tracker Field Kind - Secret.
     *
     * Sent back only as set or not set, with the last four characters of a
     * long secret.
     *
     * @since UNRELEASED
     */
    Secret,
}

/**
 * Tracker Field.
 *
 * One field of a tracker type, labeled as the CLI prompts for it.
 *
 * @since UNRELEASED
 */
public data class TrackerField(
    /**
     * Tracker Field - Key.
     *
     * The JSON key, such as "measurement_id".
     *
     * @since UNRELEASED
     */
    public val key: String,

    /**
     * Tracker Field - Label.
     *
     * The CLI's prompt label, such as "Measurement ID".
     *
     * @since UNRELEASED
     */
    public val label: String,

    /**
     * Tracker Field - Kind.
     *
     * How the Worker sends the field back.
     *
     * @since UNRELEASED
     */
    public val kind: TrackerFieldKind,

    /**
     * Tracker Field - Is Required.
     *
     * Whether the field must be filled in.
     *
     * @since UNRELEASED
     */
    public val isRequired: Boolean,

    /**
     * Tracker Field - Required Prefix.
     *
     * A prefix the value must start with, such as "tk_", or null.
     *
     * @since UNRELEASED
     */
    public val requiredPrefix: String? = null,
) {
    /**
     * Tracker Field - Is Masked.
     *
     * Reports whether the Worker sends the field back only as set or not
     * set.
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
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
     * @since UNRELEASED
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
         * @since UNRELEASED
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
 * @since UNRELEASED
 */
public sealed interface TrackerFieldIssue {
    /**
     * Tracker Field Issue - Name Required.
     *
     * The tracker name is empty.
     *
     * @since UNRELEASED
     */
    public data object NameRequired : TrackerFieldIssue

    /**
     * Tracker Field Issue - Required.
     *
     * A required field is empty.
     *
     * @since UNRELEASED
     */
    public data class Required(
        /**
         * Tracker Field Issue - Required - Label.
         *
         * The field's label.
         *
         * @since UNRELEASED
         */
        public val label: String,
    ) : TrackerFieldIssue

    /**
     * Tracker Field Issue - Needs Prefix.
     *
     * A field doesn't start with what it must, such as "https://".
     *
     * @since UNRELEASED
     */
    public data class NeedsPrefix(
        /**
         * Tracker Field Issue - Needs Prefix - Label.
         *
         * The field's label.
         *
         * @since UNRELEASED
         */
        public val label: String,

        /**
         * Tracker Field Issue - Needs Prefix - Prefix.
         *
         * What the value must start with.
         *
         * @since UNRELEASED
         */
        public val prefix: String,
    ) : TrackerFieldIssue
}

/**
 * Tracker Type.
 *
 * The services a tracker can send clicks to, named as the CLI names them.
 *
 * @since UNRELEASED
 */
public enum class TrackerType(
    /**
     * Tracker Type - Raw Value.
     *
     * The type as stored, such as "ga4".
     *
     * @since UNRELEASED
     */
    public val rawValue: String,

    /**
     * Tracker Type - Title.
     *
     * The type name from the CLI's Tracker type menu.
     *
     * @since UNRELEASED
     */
    public val title: String,
) {
    /**
     * Tracker Type - GA4.
     *
     * Google Analytics 4 Measurement Protocol.
     *
     * @since UNRELEASED
     */
    Ga4("ga4", "Google Analytics 4 (ga4)"),

    /**
     * Tracker Type - Facebook.
     *
     * Facebook Pixel.
     *
     * @since UNRELEASED
     */
    Facebook("facebook", "Facebook Pixel (facebook)"),

    /**
     * Tracker Type - Ntfy.
     *
     * An ntfy topic.
     *
     * @since UNRELEASED
     */
    Ntfy("ntfy", "ntfy"),

    /**
     * Tracker Type - Ntfy Reverse Proxy.
     *
     * A reverse proxy for ntfy.
     *
     * @since UNRELEASED
     */
    NtfyReverseProxy("ntfy-reverse-proxy", "Reverse Proxy for ntfy (ntfy-reverse-proxy)"),

    /**
     * Tracker Type - Plain Text.
     *
     * A plain-text webhook.
     *
     * @since UNRELEASED
     */
    PlainText("plain-text", "Plain Text"),

    /**
     * Tracker Type - PostHog.
     *
     * PostHog capture.
     *
     * @since UNRELEASED
     */
    Posthog("posthog", "PostHog");

    /**
     * Tracker Type - Fields.
     *
     * The type's fields in the CLI's prompt order.
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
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
         * @since UNRELEASED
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
         * @since UNRELEASED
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
 * @since UNRELEASED
 */
public data class TrackerStoredValue(
    /**
     * Tracker Stored Value - Is Set.
     *
     * Whether a value is stored.
     *
     * @since UNRELEASED
     */
    public val isSet: Boolean,

    /**
     * Tracker Stored Value - Hint.
     *
     * The last four characters with a leading ellipsis, such as "…1a2b",
     * sent only for secrets of 12 or more characters.
     *
     * @since UNRELEASED
     */
    public val hint: String? = null,
)

/**
 * Deployment Tracker.
 *
 * One tracker from GET "/__bsl/v2/trackers". Plain fields come back in
 * full; URL and secret fields only as set or not set.
 *
 * @since UNRELEASED
 */
public data class DeploymentTracker(
    /**
     * Deployment Tracker - ID.
     *
     * The random ID used to change or delete the tracker.
     *
     * @since UNRELEASED
     */
    public val id: String,

    /**
     * Deployment Tracker - ETag.
     *
     * The tracker's version, sent back in If-Match.
     *
     * @since UNRELEASED
     */
    public val etag: String,

    /**
     * Deployment Tracker - Name.
     *
     * The tracker's name, unique per Worker.
     *
     * @since UNRELEASED
     */
    public val name: String,

    /**
     * Deployment Tracker - Raw Type.
     *
     * The tracker type as stored, such as "ga4".
     *
     * @since UNRELEASED
     */
    public val rawType: String,

    /**
     * Deployment Tracker - Plain Values.
     *
     * Plain fields by JSON key.
     *
     * @since UNRELEASED
     */
    public val plainValues: Map<String, String>,

    /**
     * Deployment Tracker - Stored Values.
     *
     * URL and secret fields by JSON key, as set or not set.
     *
     * @since UNRELEASED
     */
    public val storedValues: Map<String, TrackerStoredValue>,
) {
    /**
     * Deployment Tracker - Type.
     *
     * The tracker's type, or null when this build doesn't know it.
     *
     * @since UNRELEASED
     */
    public val type: TrackerType?
        get() = TrackerType.fromRawValue(this.rawType)

    /**
     * Deployment Tracker - Type Title.
     *
     * The type name for the tracker's row.
     *
     * @since UNRELEASED
     */
    public val typeTitle: String
        get() = TrackerType.titleForRawType(this.rawType)

    /**
     * Deployment Tracker - Companion.
     *
     * Reads a tracker from the Worker's JSON.
     *
     * @since UNRELEASED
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
         * @since UNRELEASED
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
         * @since UNRELEASED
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
 * @since UNRELEASED
 */
public data class TrackerDraft(
    /**
     * Tracker Draft - Type.
     *
     * The tracker type picked.
     *
     * @since UNRELEASED
     */
    public val type: TrackerType = TrackerType.Ga4,

    /**
     * Tracker Draft - Name.
     *
     * The tracker name as typed.
     *
     * @since UNRELEASED
     */
    public val name: String = "",

    /**
     * Tracker Draft - Values.
     *
     * Typed values by JSON key.
     *
     * @since UNRELEASED
     */
    public val values: Map<String, String> = emptyMap(),

    /**
     * Tracker Draft - Replacing.
     *
     * Keys of stored URL and secret fields the person chose to replace.
     *
     * @since UNRELEASED
     */
    public val replacing: Set<String> = emptySet(),

    /**
     * Tracker Draft - Original.
     *
     * The tracker being edited, or null for a new tracker.
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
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
     * @since UNRELEASED
     */
    public fun storedValue(field: TrackerField): TrackerStoredValue? {
        val currentOriginal = this.original

        if (!this.keepsStoredValue(field) || currentOriginal == null) {
            return null
        }

        return currentOriginal.storedValues[field.key]
    }

    /**
     * Tracker Draft - Issue.
     *
     * The first problem in reading order, or null when the draft can be
     * sent.
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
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
     * Tracker Draft - Companion.
     *
     * Starts a draft for an existing tracker.
     *
     * @since UNRELEASED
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
         * @since UNRELEASED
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
