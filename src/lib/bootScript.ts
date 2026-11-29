/**
 * The script app/layout.tsx runs in <head> before the page paints, so the
 * chosen design, accent and animations setting show from the first frame
 * instead of flashing the defaults. A plain module (not 'use client'): the
 * server layout needs the string itself, and a value exported from a
 * client module reaches server code only as a client reference.
 *
 * Kept tiny and self-contained. src/lib/appearanceDom.ts fills in the
 * accent shades after, and src/lib/motionPreference.ts handles the
 * animations button.
 */

import { APPEARANCE_KEY } from './appearance';

export const MOTION_KEY = 'lwedflix:motion';

export const BOOT_SCRIPT = `(function(){try{
var r=document.documentElement;
try{if(localStorage.getItem(${JSON.stringify(MOTION_KEY)})==="off")r.classList.add("motion-off")}catch(e){}
var v=null;try{v=localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)})}catch(e){}
var a=null;try{a=v?JSON.parse(v):null}catch(e){}
if(!a&&window.lwedflixAppearance)a=window.lwedflixAppearance.initial;
if(!a||(a.theme!=="classic"&&a.theme!=="metro"))return;
r.setAttribute("data-theme",a.theme);
if(typeof a.accent==="string"&&/^#[0-9a-fA-F]{6}$/.test(a.accent))r.style.setProperty("--accent",a.accent);
}catch(e){}})();`;
