import { useState } from 'react';
import { BookOpen, Calendar, Clock, MapPin, User } from 'lucide-react';
import type { Formation } from '../types/formation';

interface FormationDetailProps {
  formation: Formation;
  enrolledCount: number;
}

export function FormationDetail({
  formation,
  enrolledCount,
}: FormationDetailProps) {
  const [imageError, setImageError] = useState(false);
  const remainingSeats = Math.max(0, formation.capaciteMax - enrolledCount);
  const occupancyPct = Math.min(
    100,
    Math.round((enrolledCount / formation.capaciteMax) * 100),
  );

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visuel latéral harmonisé en hauteur sur desktop */}
        <div className="relative lg:col-span-4 min-h-[220px] bg-[#ECEFF4]">
          {!imageError ? (
            <img
              src={formation.imageUrl}
              alt={formation.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center bg-gradient-to-br from-[#E2E8F0] to-[#F1F5F9] p-6 text-center">
              <BookOpen className="mb-2 h-9 w-9 text-[#64748B]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#475569]">
                {formation.code}
              </span>
            </div>
          )}
        </div>

        {/* Contenu descriptif complet */}
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="font-mono font-medium text-[#1D4ED8]">
                {formation.code}
              </span>
              <span aria-hidden="true" className="text-[#CBD2DC]">·</span>
              <span>{formation.filiere}</span>
              <span aria-hidden="true" className="text-[#CBD2DC]">·</span>
              <span>Niveau {formation.niveau.toLowerCase()}</span>
            </div>

            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl text-balance">
              {formation.titre}
            </h2>

            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#475569]">
              {formation.description}
            </p>
          </div>

          {/* Repères clés en bande typographique alignée */}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#E2E6EC] pt-5 sm:grid-cols-4">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Formateur</span>
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {formation.formateur}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Volume horaire</span>
              </dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#0F172A] tabular-nums">
                {formation.dureeHeures} heures
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Session</span>
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {formation.prochaineSession}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Salle</span>
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {formation.salle}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Programme modulaire et objectifs séparés par une fine ligne */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-[#E2E6EC]">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:border-r lg:border-[#E2E6EC]">
          <h3 className="font-display text-base font-semibold text-[#0F172A]">
            Programme des modules
          </h3>
          <ol className="mt-4 divide-y divide-[#F1F3F6]">
            {formation.modules.map((mod) => (
              <li
                key={mod.ordre}
                className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                    {String(mod.ordre).padStart(2, '0')}.
                  </span>
                  <span className="text-sm text-[#0F172A]">{mod.titre}</span>
                </div>
                <span className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                  {mod.heures} h
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 border-t border-[#E2E6EC] lg:border-t-0 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              Objectifs pédagogiques
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#475569]">
              {formation.objectifs.map((objectif) => (
                <li key={objectif} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1D4ED8]"
                  />
                  <span>{objectif}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#F1F3F6] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Taux de remplissage</span>
              <span className="font-mono font-medium text-[#0F172A] tabular-nums">
                {enrolledCount}/{formation.capaciteMax} ({occupancyPct}%)
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFF4]">
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${
                  remainingSeats === 0 ? 'bg-[#B45309]' : 'bg-[#1D4ED8]'
                }`}
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              {remainingSeats > 0
                ? `${remainingSeats} place${remainingSeats > 1 ? 's' : ''} disponible${remainingSeats > 1 ? 's' : ''} pour la prochaine cohorte.`
                : 'Capacité maximale atteinte pour cette session.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
