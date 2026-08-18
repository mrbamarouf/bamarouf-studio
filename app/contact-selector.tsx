"use client";

import { useEffect, useId, useRef } from "react";
import type { Language } from "./content";

export type OpenContactSelector = (returnFocusTarget?: HTMLElement | null) => void;

export const contactSelectorCopy = {
  en: {
    entry: {
      primary: "Contact a Specialist",
      clarity: "Three independent specialists. Choose the right world for your project.",
      microcopy: "Choose Tarik, Noor or Khaled.",
      aria: "Open contact selector",
    },
    modal: {
      eyebrow: "BAMAROUF STUDIO",
      heading: "Who would you like to contact?",
      supporting:
        "BAMAROUF STUDIO is the shared lobby for three independent specialists. Choose the world that best matches what you need.",
      close: "Close",
      closeAria: "Close contact selector",
    },
    actions: {
      whatsapp: "WhatsApp",
      email: "Email",
      website: "Visit Website",
    },
  },
  ar: {
    entry: {
      primary: "تواصل مع أحد المتخصصين",
      clarity: "ثلاثة متخصصين مستقلين. اختر العالم الأنسب لمشروعك.",
      microcopy: "اختر طارق أو نور أو خالد.",
      aria: "افتح اختيار جهة التواصل",
    },
    modal: {
      eyebrow: "بامعروف استديو",
      heading: "مع من ترغب في التواصل؟",
      supporting:
        "بامعروف استديو هو المدخل المشترك لثلاثة متخصصين مستقلين. اختر العالم الأنسب لاحتياجك.",
      close: "إغلاق",
      closeAria: "إغلاق اختيار جهة التواصل",
    },
    actions: {
      whatsapp: "واتساب",
      email: "البريد الإلكتروني",
      website: "زيارة الموقع",
    },
  },
} as const;

const contactOptions = [
  {
    id: "tarik",
    phone: "966503938398",
    email: "tarikbamarouf@gmail.com",
    website: "https://tarikbamarouf.com",
    en: {
      name: "Tarik Bamarouf",
      specialty: "Digital Experiences",
      description: "Websites, e-commerce, UX/UI and digital experiences.",
      whatsappMessage:
        "Hello Tarik, I reached you through BAMAROUF STUDIO and would like to discuss a digital project.",
    },
    ar: {
      name: "طارق بامعروف",
      specialty: "التجارب الرقمية",
      description: "تصميم وتطوير المواقع، المتاجر الرقمية، وتجارب المستخدم.",
      whatsappMessage:
        "مرحبًا طارق، وصلت إليك عن طريق بامعروف استديو وأرغب في مناقشة مشروع رقمي.",
    },
  },
  {
    id: "noor",
    phone: "966505805234",
    email: "Noor.bamarouf0@gmail.com",
    website: "https://noorbamarouf.com",
    en: {
      name: "Noor Bamarouf",
      specialty: "Graphic Design",
      description: "Brand identities, logos, editorial, print and social design.",
      whatsappMessage:
        "Hello Noor, I reached you through BAMAROUF STUDIO and would like to discuss a graphic design project.",
    },
    ar: {
      name: "نور بامعروف",
      specialty: "التصميم الجرافيكي",
      description: "الهويات البصرية، الشعارات، المطبوعات، وتصميم المحتوى.",
      whatsappMessage:
        "مرحبًا نور، وصلت إليك عن طريق بامعروف استديو وأرغب في مناقشة مشروع تصميم.",
    },
  },
  {
    id: "khaled",
    phone: "966596969687",
    email: "kbamarouf@gmail.com",
    website: "https://khaledbamarouf.com",
    en: {
      name: "Khaled Bamarouf",
      specialty: "AI Automation Engineer & Builder",
      description: "AI solutions, automations, system integrations and engineering.",
      whatsappMessage:
        "Hello Khaled, I reached you through BAMAROUF STUDIO and would like to discuss an AI automation or systems project.",
    },
    ar: {
      name: "خالد بامعروف",
      specialty: "مهندس ومطوّر حلول الذكاء الاصطناعي والأتمتة",
      description: "حلول الذكاء الاصطناعي، الأتمتة، تكامل الأنظمة، والهندسة التقنية.",
      whatsappMessage:
        "مرحبًا خالد، وصلت إليك عن طريق بامعروف استديو وأرغب في مناقشة مشروع ذكاء اصطناعي أو أتمتة أو أنظمة.",
    },
  },
  {
    id: "studio",
    phone: "966573511132",
    en: {
      name: "BAMAROUF STUDIO General Inquiries",
      specialty: "Studio Contact",
      description: "General inquiries for BAMAROUF STUDIO.",
    },
    ar: {
      name: "بامعروف استديو للاستفسارات العامة",
      specialty: "تواصل عام",
      description: "للاستفسارات العامة الخاصة ببامعروف استديو.",
    },
  },
] as const;

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function whatsappHref(phone: string, message?: string) {
  if (!message) return `https://wa.me/${phone}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function restoreFocus(target: HTMLElement | null) {
  if (!target?.isConnected) return;
  if (target.closest("[inert], [aria-hidden='true']")) return;
  target.focus({ preventScroll: true });
}

export function ContactSelector({
  open,
  language,
  onClose,
  restoreFocusTarget,
}: {
  open: boolean;
  language: Language;
  onClose: () => void;
  restoreFocusTarget: HTMLElement | null;
}) {
  const headingId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = contactSelectorCopy[language];

  useEffect(() => {
    if (!open) return;

    const previousFocus = restoreFocusTarget
      ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    document.body.classList.add("contact-selector-open");

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter((element) => element.offsetParent !== null || element === closeButtonRef.current);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("contact-selector-open");
      window.setTimeout(() => restoreFocus(previousFocus), 0);
    };
  }, [open, onClose, restoreFocusTarget]);

  if (!open) return null;

  return (
    <div
      className="contact-selector-overlay"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-describedby={descriptionId}
        aria-labelledby={headingId}
        aria-modal="true"
        className="contact-selector-dialog"
        dir={language === "ar" ? "rtl" : "ltr"}
        ref={dialogRef}
        role="dialog"
      >
        <button
          aria-label={t.modal.closeAria}
          className="contact-selector-close"
          onClick={onClose}
          ref={closeButtonRef}
          type="button"
        >
          <span aria-hidden="true">×</span>
          <small>{t.modal.close}</small>
        </button>

        <div className="contact-selector-intro">
          <p className="contact-selector-eyebrow">{t.modal.eyebrow}</p>
          <h2 id={headingId}>{t.modal.heading}</h2>
          <p id={descriptionId}>{t.modal.supporting}</p>
        </div>

        <div className="contact-selector-cards">
          {contactOptions.map((option) => {
            const localized = option[language];
            const email = "email" in option ? option.email : null;
            const website = "website" in option ? option.website : null;
            const whatsappMessage = "whatsappMessage" in localized
              ? localized.whatsappMessage
              : undefined;

            return (
              <article
                className="contact-card"
                data-specialist={option.id}
                key={option.id}
              >
                <div className="contact-card-copy">
                  <h3>{localized.name}</h3>
                  <strong>{localized.specialty}</strong>
                  <p>{localized.description}</p>
                </div>

                <div className="contact-card-actions" data-actions={email ? "multiple" : "single"}>
                  <a
                    aria-label={`${t.actions.whatsapp}: ${localized.name}`}
                    className="contact-card-action contact-card-action-primary"
                    href={whatsappHref(option.phone, whatsappMessage)}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t.actions.whatsapp}
                  </a>
                  {email ? (
                    <a
                      aria-label={`${t.actions.email}: ${localized.name}`}
                      className="contact-card-action"
                      href={`mailto:${email}`}
                    >
                      {t.actions.email}
                    </a>
                  ) : null}
                </div>

                {website ? (
                  <a
                    aria-label={`${t.actions.website}: ${localized.name}`}
                    className="contact-card-website"
                    href={website}
                  >
                    {t.actions.website}
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
