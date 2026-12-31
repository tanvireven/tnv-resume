"use client";

import { ImagePlus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FieldWrapper } from "@/components/builder/editor/form-controls";
import { PhotoCropDialog } from "@/components/builder/export/photo-crop-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEmptyCustomLink } from "@/features/cv/defaults/empty-cv";
import { optionalEmailSchema, safeOptionalUrlSchema } from "@/features/cv/schemas/cv.schema";
import { useCVStore } from "@/features/cv/state/cv-store";
import type { ProfilePhoto } from "@/features/cv/types/cv";

function validateEmail(value: string): string | undefined {
  const result = optionalEmailSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

function validateUrl(value: string): string | undefined {
  const result = safeOptionalUrlSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function PersonalInfoSection() {
  const personalInfo = useCVStore((state) => state.document.personalInfo);
  const showPhoto = useCVStore((state) => state.document.customization.layout.showPhoto);
  const updatePersonalInfo = useCVStore((state) => state.updatePersonalInfo);
  const updateLayout = useCVStore((state) => state.updateLayout);

  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const emailError = validateEmail(personalInfo.email);
  const websiteError = validateUrl(personalInfo.website);
  const linkedinError = validateUrl(personalInfo.linkedin);
  const githubError = validateUrl(personalInfo.github);
  const portfolioError = validateUrl(personalInfo.portfolio);

  function handleAddCustomLink() {
    updatePersonalInfo(
      { customLinks: [...personalInfo.customLinks, createEmptyCustomLink()] },
      "personal:custom-links"
    );
  }

  function handleUpdateCustomLink(id: string, field: "label" | "url", value: string) {
    updatePersonalInfo(
      {
        customLinks: personalInfo.customLinks.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      },
      `personal:link:${id}`
    );
  }

  function handleRemoveCustomLink(id: string) {
    updatePersonalInfo(
      {
        customLinks: personalInfo.customLinks.filter((item) => item.id !== id),
      },
      "personal:custom-links"
    );
  }

  function handleSavePhoto(photo: ProfilePhoto) {
    updatePersonalInfo({ photo }, "personal:photo");
    if (!showPhoto) {
      updateLayout({ showPhoto: true });
    }
  }

  function handleRemovePhoto() {
    updatePersonalInfo({ photo: null }, "personal:photo");
    updateLayout({ showPhoto: false });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Personal Information
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          Header identity, contact details, and professional links. Only filled fields appear on
          your exported CV.
        </p>
      </div>

      {/* Optional Profile Photo Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center gap-3.5">
          {personalInfo.photo ? (
            <Image
              src={personalInfo.photo.dataUrl}
              alt={personalInfo.photo.alt}
              width={52}
              height={52}
              unoptimized
              className={
                personalInfo.photo.shape === "circle"
                  ? "h-13 w-13 rounded-full border border-border object-cover"
                  : personalInfo.photo.shape === "rounded"
                    ? "h-13 w-13 rounded-lg border border-border object-cover"
                    : "h-13 w-13 rounded-none border border-border object-cover"
              }
            />
          ) : (
            <div className="flex h-13 w-13 items-center justify-center rounded-full border border-dashed border-border-strong bg-surface-muted text-text-secondary">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-foreground">Profile photo (optional)</p>
            <p className="text-xs text-text-secondary">
              Processed locally in browser memory. Recommended only where local norms expect one.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {personalInfo.photo ? (
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-text-secondary">
              <input
                type="checkbox"
                checked={showPhoto}
                onChange={(event) => updateLayout({ showPhoto: event.target.checked })}
                className="h-3.5 w-3.5 rounded border-border accent-primary"
              />
              <span>Show in CV</span>
            </label>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setPhotoModalOpen(true)}
          >
            {personalInfo.photo ? "Edit photo" : "Add photo"}
          </Button>
        </div>
      </div>

      {/* Core Identity */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrapper id="personal-fullName" label="Full name" className="sm:col-span-2">
          <Input
            id="personal-fullName"
            placeholder="e.g., Nadia Rahman"
            value={personalInfo.fullName}
            onChange={(event) =>
              updatePersonalInfo({ fullName: event.target.value }, "personal:fullName")
            }
          />
        </FieldWrapper>

        <FieldWrapper id="personal-headline" label="Professional headline" className="sm:col-span-2">
          <Input
            id="personal-headline"
            placeholder="e.g., Senior Full-Stack Software Engineer"
            value={personalInfo.headline}
            onChange={(event) =>
              updatePersonalInfo({ headline: event.target.value }, "personal:headline")
            }
          />
        </FieldWrapper>

        <FieldWrapper id="personal-email" label="Email" error={emailError}>
          <Input
            id="personal-email"
            type="email"
            placeholder="name@example.com"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "personal-email-error" : undefined}
            value={personalInfo.email}
            onChange={(event) =>
              updatePersonalInfo({ email: event.target.value }, "personal:email")
            }
          />
        </FieldWrapper>

        <FieldWrapper
          id="personal-phone"
          label="Phone"
          hint="International formats supported (e.g., +880, +44, +1)."
        >
          <Input
            id="personal-phone"
            type="tel"
            placeholder="+44 20 7946 0182"
            value={personalInfo.phone}
            onChange={(event) =>
              updatePersonalInfo({ phone: event.target.value }, "personal:phone")
            }
          />
        </FieldWrapper>
      </div>

      {/* Location */}
      <div className="space-y-3 border-t border-border pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Location
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldWrapper id="personal-city" label="City">
            <Input
              id="personal-city"
              placeholder="London"
              value={personalInfo.city}
              onChange={(event) =>
                updatePersonalInfo({ city: event.target.value }, "personal:city")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-country" label="Country">
            <Input
              id="personal-country"
              placeholder="United Kingdom"
              value={personalInfo.country}
              onChange={(event) =>
                updatePersonalInfo({ country: event.target.value }, "personal:country")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-address" label="Street address (optional)">
            <Input
              id="personal-address"
              placeholder="Optional street line"
              value={personalInfo.address}
              onChange={(event) =>
                updatePersonalInfo({ address: event.target.value }, "personal:address")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-postalCode" label="Postal code (optional)">
            <Input
              id="personal-postalCode"
              placeholder="EC2A 4NE"
              value={personalInfo.postalCode}
              onChange={(event) =>
                updatePersonalInfo({ postalCode: event.target.value }, "personal:postalCode")
              }
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Links */}
      <div className="space-y-3 border-t border-border pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Professional Links
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldWrapper id="personal-website" label="Website" error={websiteError}>
            <Input
              id="personal-website"
              type="url"
              placeholder="https://yourdomain.example"
              aria-invalid={Boolean(websiteError)}
              value={personalInfo.website}
              onChange={(event) =>
                updatePersonalInfo({ website: event.target.value }, "personal:website")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-linkedin" label="LinkedIn" error={linkedinError}>
            <Input
              id="personal-linkedin"
              type="url"
              placeholder="https://linkedin.com/in/username"
              aria-invalid={Boolean(linkedinError)}
              value={personalInfo.linkedin}
              onChange={(event) =>
                updatePersonalInfo({ linkedin: event.target.value }, "personal:linkedin")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-github" label="GitHub" error={githubError}>
            <Input
              id="personal-github"
              type="url"
              placeholder="https://github.com/username"
              aria-invalid={Boolean(githubError)}
              value={personalInfo.github}
              onChange={(event) =>
                updatePersonalInfo({ github: event.target.value }, "personal:github")
              }
            />
          </FieldWrapper>

          <FieldWrapper id="personal-portfolio" label="Portfolio" error={portfolioError}>
            <Input
              id="personal-portfolio"
              type="url"
              placeholder="https://portfolio.example"
              aria-invalid={Boolean(portfolioError)}
              value={personalInfo.portfolio}
              onChange={(event) =>
                updatePersonalInfo({ portfolio: event.target.value }, "personal:portfolio")
              }
            />
          </FieldWrapper>
        </div>

        {/* Custom Links */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">Custom links</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={personalInfo.customLinks.length >= 10}
              onClick={handleAddCustomLink}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add link</span>
            </Button>
          </div>

          {personalInfo.customLinks.map((link) => {
            const urlErr = validateUrl(link.url);
            return (
              <div key={link.id} className="space-y-1">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <Input
                    className="sm:col-span-4"
                    placeholder="Label (e.g., Google Scholar)"
                    aria-label="Custom link label"
                    value={link.label}
                    onChange={(event) =>
                      handleUpdateCustomLink(link.id, "label", event.target.value)
                    }
                  />
                  <div className="flex items-center gap-1.5 sm:col-span-8">
                    <Input
                      type="url"
                      placeholder="https://..."
                      aria-label="Custom link URL"
                      aria-invalid={Boolean(urlErr)}
                      value={link.url}
                      onChange={(event) =>
                        handleUpdateCustomLink(link.id, "url", event.target.value)
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0 text-text-secondary hover:text-error"
                      onClick={() => handleRemoveCustomLink(link.id)}
                      aria-label="Remove custom link"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                {urlErr ? <p className="text-xs font-medium text-error">{urlErr}</p> : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Regional Personal Details (Off by Default) */}
      <div className="space-y-3 border-t border-border pt-5">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={personalInfo.showOptionalPersonalFields}
            onChange={(event) =>
              updatePersonalInfo(
                { showOptionalPersonalFields: event.target.checked },
                "personal:optional-toggle"
              )
            }
            className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
          />
          <div>
            <span className="text-xs font-semibold text-foreground">
              Include optional regional fields (Nationality &amp; Date of Birth)
            </span>
            <p className="mt-0.5 text-xs text-text-secondary">
              Disabled by default because anti-discrimination norms in many countries advise against
              including personal demographic details on a resume.
            </p>
          </div>
        </label>

        {personalInfo.showOptionalPersonalFields ? (
          <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
            <FieldWrapper id="personal-nationality" label="Nationality">
              <Input
                id="personal-nationality"
                placeholder="Optional"
                value={personalInfo.nationality}
                onChange={(event) =>
                  updatePersonalInfo({ nationality: event.target.value }, "personal:nationality")
                }
              />
            </FieldWrapper>

            <FieldWrapper id="personal-dob" label="Date of birth">
              <Input
                id="personal-dob"
                placeholder="e.g., 14 May 1998"
                value={personalInfo.dateOfBirth}
                onChange={(event) =>
                  updatePersonalInfo({ dateOfBirth: event.target.value }, "personal:dob")
                }
              />
            </FieldWrapper>
          </div>
        ) : null}
      </div>

      <PhotoCropDialog
        open={photoModalOpen}
        currentPhoto={personalInfo.photo}
        fullName={personalInfo.fullName}
        onSave={handleSavePhoto}
        onRemove={handleRemovePhoto}
        onClose={() => setPhotoModalOpen(false)}
      />
    </div>
  );
}