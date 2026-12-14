import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { localizeProjects, type LocalizedProject } from "@/i18n/localized";
import { fetchProjectBySlug, fetchPublishedProjects } from "@/lib/cmsProjects";
import { isSupabaseConfigured } from "@/lib/supabase";

export function useCmsProjects() {
  const { content, locale } = useI18n();
  const [projects, setProjects] = useState<LocalizedProject[]>(() =>
    isSupabaseConfigured ? [] : localizeProjects(content),
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let cancelled = false;

    if (!isSupabaseConfigured) {
      // No local built-in projects; keep portfolio empty unless CMS is configured.
      setProjects(localizeProjects(content));
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPublishedProjects(content, locale)
      .then((data) => {
        if (cancelled) return;
        // If Supabase returns an empty list, show the empty state (no local fallback).
        setProjects(data ?? []);
      })
      .catch(() => {
        if (!cancelled) setProjects([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [content, locale]);

  return { projects, loading };
}

export function useCmsProject(slug: string | undefined) {
  const { content, locale } = useI18n();
  const [project, setProject] = useState<LocalizedProject | undefined>(() => {
    if (!slug || isSupabaseConfigured) return undefined;
    return localizeProjects(content).find((p) => p.slug === slug);
  });
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setProject(undefined);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      // No local built-in projects; only show CMS-backed content when configured.
      setProject(localizeProjects(content).find((p) => p.slug === slug));
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchProjectBySlug(slug, content, locale)
      .then((data) => {
        if (!cancelled) setProject(data);
      })
      .catch(() => {
        if (!cancelled) setProject(undefined);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, content, locale]);

  return { project, loading };
}
