import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { recommendedDestinations, searchDestinations } from "../search";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16.5 20.5 21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function DestinationSearch({
  compact = false,
  collapsible = false,
  tone = "solid",
  placeholder = "Search a destination",
  onNavigate,
}) {
  const navigate = useNavigate();
  const listId = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(!collapsible);
  const [active, setActive] = useState(0);

  const matches = useMemo(() => searchDestinations(query), [query]);
  const trimmed = query.trim();
  const showingRecommendations = trimmed.length > 0 && matches.length === 0;
  const options = showingRecommendations ? recommendedDestinations() : matches;

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
        if (collapsible && !query.trim()) setExpanded(false);
      }
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [collapsible, query]);

  useEffect(() => {
    if (expanded && collapsible) inputRef.current?.focus();
  }, [expanded, collapsible]);

  function go(item) {
    if (!item) return;
    setQuery("");
    setOpen(false);
    if (collapsible) setExpanded(false);
    onNavigate?.();
    navigate(item.href);
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, Math.max(options.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (options[active]) go(options[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
      if (collapsible && !query.trim()) setExpanded(false);
    }
  }

  if (collapsible && !expanded) {
    return (
      <div ref={rootRef} className={`dest-search compact icon-only${tone === "hero" ? " on-hero" : ""}`}>
        <button
          type="button"
          className="dest-search-toggle"
          aria-label="Search destinations"
          onClick={() => setExpanded(true)}
        >
          <SearchIcon />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`dest-search${compact ? " compact" : ""}${tone === "hero" ? " on-hero" : ""}`}
    >
      <label className="sr-only" htmlFor={`${listId}-input`}>
        Search destinations
      </label>
      <span className="dest-search-icon">
        <SearchIcon />
      </span>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={open && trimmed.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (trimmed) setOpen(true);
        }}
        onBlur={() => {
          if (collapsible && !query.trim()) {
            window.setTimeout(() => {
              if (!rootRef.current?.contains(document.activeElement)) setExpanded(false);
            }, 120);
          }
        }}
        onKeyDown={onKeyDown}
      />
      {open && trimmed ? (
        <div className="dest-search-panel" id={listId} role="listbox">
          {showingRecommendations ? (
            <p className="dest-search-empty">
              No destination matches “{trimmed}”. These are places we run.
            </p>
          ) : null}
          {options.map((item, index) => (
            <button
              key={`${item.href}-${item.label}`}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              aria-selected={index === active}
              className={index === active ? "active" : ""}
              onMouseEnter={() => setActive(index)}
              onClick={() => go(item)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
