"use client";

import * as React from "react";
import { sectionPage } from "@/lib/sections";

/**
 * Old links like isabelle.hietech.my/#ambassador pointed at sections of the
 * long homepage. A server redirect never sees the part after "#", so this
 * runs in the browser and sends the visitor to the page that holds it now.
 */
export function HashRedirect() {
  React.useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const page = id ? sectionPage[id] : undefined;
    if (page && page !== "/") window.location.replace(`${page}#${id}`);
  }, []);
  return null;
}
