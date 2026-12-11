import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { localizeProjects, type LocalizedProject } from "@/i18n/localized";
import { fetchProjectBySlug, fetchPublishedProjects } from "@/lib/cmsProjects";
import { isSupabaseConfigured } from "@/lib/supabase";

export function useCmsProjects() {
  const { content, locale } = useI18n();
  const [projects, setProjects] = useState<LocalizedProject[]>(() => localizeProjects(content));
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let cancelled = false;
    // Always keep local data as the baseline (and update on locale change).
    setProjects(localizeProjects(content));

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPublishedProjects(content, locale)
      .then((data) => {
        if (!cancelled) setProjects(data);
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
  const [project, setProject] = useState<LocalizedProject | undefined>(() =>
    slug ? localizeProjects(content).find((p) => p.slug === slug) : undefined,
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setProject(undefined);
      setLoading(false);
      return;
    }

    // Local baseline
    setProject(localizeProjects(content).find((p) => p.slug === slug));

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchProjectBySlug(slug, content, locale)
      .then((data) => {
        if (!cancelled) setProject(data);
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
