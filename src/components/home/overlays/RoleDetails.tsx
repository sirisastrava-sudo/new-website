"use client";

import { useRef, type KeyboardEvent } from "react";
import { ArrowUpRight, Lightbulb, Search, Sprout } from "lucide-react";

type Role = {
  id: string;
  title: string;
  description: string;
  chips: readonly string[];
  color: string;
  banner: string;
};

const icons = {
  consultant: Search,
  innovator: Lightbulb,
  incubator: Sprout,
};

export function RoleDetails({ role }: { role: Role }) {
  const details = useRef<HTMLDetailsElement>(null);
  const Icon = icons[role.id as keyof typeof icons] ?? Lightbulb;

  function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !details.current?.open) return;
    event.preventDefault();
    details.current.open = false;
    details.current.querySelector("summary")?.focus();
  }

  return (
    <details
      className={`home-role-card home-role-card--${role.color}`}
      ref={details}
      onKeyDown={closeOnEscape}
    >
      <summary>
        <span className="home-role-card__icon"><Icon size={23} aria-hidden="true" /></span>
        <span className="home-role-card__banner">{role.banner}</span>
        <strong>{role.title}</strong>
        <span className="home-role-card__description">{role.description}</span>
        <span className="home-role-card__open">Explore role <ArrowUpRight size={15} aria-hidden="true" /></span>
      </summary>
      <ul className="home-role-card__chips">
        {role.chips.map((chip) => <li key={chip}>{chip}</li>)}
      </ul>
    </details>
  );
}
