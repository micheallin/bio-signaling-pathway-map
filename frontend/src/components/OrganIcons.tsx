import React from "react";

interface IconProps {
  organId: "liver" | "lung" | "epithelium";
  size?: number;
}

export function OrganIcon({ organId, size = 16 }: IconProps) {
  if (organId === "liver") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 13.5C4 8.5 8.5 6 15 6c3.2 0 5 1.5 5 3.6 0 2.5-2.6 4.2-6 4.7-2.8.4-4.2 1.8-5.4 3.4-.8 1-2.2 1.3-3.2.5C4.4 17.4 4 15.6 4 13.5Z" />
        <path d="M12.5 6.3c-.6 2.7-.2 5.4 1.2 7.8" />
      </svg>
    );
  }

  if (organId === "lung") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 4v8" />
        <path d="M12 9.5 8.5 12" />
        <path d="M12 9.5 15.5 12" />
        <path d="M9.5 8C6.5 8.2 4 11.2 4 15.2 4 18 5.6 19.5 7.5 19.5c1.5 0 2.5-.9 2.5-2.4V10" />
        <path d="M14.5 8c3 .2 5.5 3.2 5.5 7.2 0 2.8-1.6 4.3-3.5 4.3-1.5 0-2.5-.9-2.5-2.4V10" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="6" width="6" height="12" rx="1.8" />
      <rect x="9" y="6" width="6" height="12" rx="1.8" />
      <rect x="15" y="6" width="6" height="12" rx="1.8" />
      <circle cx="6" cy="13" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="13" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="18" cy="13" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
