/**
 * Capa de acceso al contenido. Hoy lee los archivos de src/content/.
 * Para conectar un CMS (Sanity, Strapi, Contentful, Supabase…), cambia solo estas funciones:
 * las páginas y componentes no necesitan saber de dónde vienen los datos.
 */
import { insights } from '@/content/insights';
import { services } from '@/content/services';
import { projects } from '@/content/work';

export const getServices = async () => services;
export const getService = async (slug: string) => services.find((s) => s.slug === slug) ?? null;
export const getProjects = async () => projects;
export const getProject = async (slug: string) => projects.find((p) => p.slug === slug) ?? null;
export const getInsights = async () => insights;
export const getInsight = async (slug: string) => insights.find((a) => a.slug === slug) ?? null;
