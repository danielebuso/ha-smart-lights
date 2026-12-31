const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'm9 6 6 6-6 6',
  find: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  tree: 'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4M6 16v-4h12v4',
  info: 'M12 17v-6m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  trash: 'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 5v6m4-6v6',
  wall: 'M4 3h16v18H4zM8 7h8v10H8zm3 7h2',
  remote: 'M9 2h6q3 0 3 3v14q0 3-3 3H9q-3 0-3-3V5q0-3 3-3Zm5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-4 6h4m-4 3h4',
  desk: 'M4 20h8M8 20l-4-9 7-6M9 5l3-3 6 3-6 7-3-7ZM15 10l2 2m1-5 3 1m-9 5 1 3',
  kitchen: 'M12 2v5M4 16h16l-2-5c-2-5-10-5-12 0l-2 5ZM10 19q2 3 4 0',
  bulb: 'M9 17h6m-5 4h4M8 14a7 7 0 1 1 8 0l-1 3H9l-1-3',
  yaml: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
  form: 'M3 5h18M3 12h18M3 19h18M7 3v4m9 3v4M9 17v4',
  cmd: 'M9 11V5a2 2 0 0 1 4 0v7l3-1 4 2v4l-2 5H9l-5-7q0-2 2-2l3 2v-4M6 4Q5 7 6 9m10-5q1 3 0 5',
  radio: 'M3 6q-5 6 0 12M7 9q-3 3 0 6M17 9q3 3 0 6M21 6q5 6 0 12M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  down: 'm6 9 6 6 6-6',
  power: 'M12 2v10M6 5a9 9 0 1 0 12 0',
  plug: 'M8 3v5m8-5v5M5 8h14v3a7 7 0 1 1-14 0ZM12 18v4',
  check: 'm4 12 5 5L20 6',
  log: 'M3 11a9 9 0 1 1 3 8M3 5v6h6M12 7v5l3 2',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  copy: 'M9 8h11v13H9zM15 5V2H4v13h2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  feedback: 'M2 7h17m-4-4 4 4-4 4m7 6H5m4-4-4 4 4 4',
  chart: 'M3 3v18h18M5 15l6-6 4 1 6-6M7 18l6-5 4 2 4-4',
}
export const icon = (k) =>
  `<svg class="symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const office = `
<rect x="17" y="0" width="93" height="124" fill="#192b3a"/>
<rect x="22" y="0" width="83" height="118" fill="url(#slsky)"/>
<circle cx="45" cy="27" r="10" fill="#d2e7fb"/>
<path fill="#406387" d="M22 78 46 58 54 62 77 40 105 66V118H22"/>
<path fill="#294965" d="m22 81 20-11 20 12 37-30 6 5v61H22"/>
<path fill="#1d354a" d="M22 78h12v10h12V74h16v13h7V70h24v13h12v35H22"/>
<path fill="#ffd797" d="M25 92h3v3h-3zm29-10h3v3h-3zm20 4h4v3h-4zm8-8h4v3h-4zm0 8h4v3h-4zm16 12h3v3h-3z"/>
<path stroke="#203041" stroke-width="4" d="M61 0v120M20 50h85"/>
<path stroke="#677d8e" stroke-width="3" d="M14 121h100"/>
<path fill="#577185" opacity=".8" d="M0 0h34l-7 119 4 55H0zm92 0h33l-4 173H98z"/>
<path stroke="#395066" stroke-width="6" opacity=".65" d="M8 0v164M22 0l-7 125M104 0l5 139m6-139 3 165"/>
<g data-glow="room"><rect width="400" height="181" fill="url(#slup)"/></g>
<rect x="297" y="21" width="63" height="73" rx="1" fill="#243040"/>
<rect x="301" y="25" width="55" height="65" fill="#b3bfbc"/>
<path d="M307 32h43v52h-43z" fill="#718e9d"/><circle cx="333" cy="47" r="9" fill="#f3bf83"/>
<path fill="#345264" d="M307 67q12-11 20-8t23-2v27h-43Z"/><path fill="#243e51" d="M307 71q28 4 43-7v20h-43Z"/>
<g data-glow="main">
 <ellipse cx="149" cy="108" rx="130" ry="118" fill="url(#slglow)"/>
 <path d="m139 73 25-7 63 77H90Z" fill="url(#slbeam)" opacity=".8"/>
</g>
<rect x="34" y="145" width="331" height="9" rx="2" fill="#5a4039"/><rect x="43" y="154" width="12" height="28" fill="#172635"/><rect x="285" y="154" width="67" height="30" fill="#293d4b"/>
<path stroke="#556672" d="M286 170h66M313 162h11"/>
<path d="M44 136h310l11 9H34Z" fill="#99715b"/>
<ellipse cx="147" cy="141" rx="88" ry="4" data-glow="main" fill="url(#slglow)"/>
<path d="M83 139h24m-12-2-19-67 52-20" stroke="#1b2832" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="m96 136-19-66 51-20" stroke="#db9f59" stroke-width="2.5" fill="none"/><circle cx="76" cy="70" r="6" fill="#b97940"/><circle cx="76" cy="70" r="2" fill="#ffe1a3"/>
<path d="m123 53 13-6 5 9-14 6Z" fill="#eda754"/>
<ellipse cx="148" cy="73" rx="11" ry="8" fill="#a59983"/><ellipse cx="148" cy="73" rx="11" ry="8" fill="#fff7c8" data-glow="main"/>
<path d="M125 85q-13-24 8-32t36 13Z" fill="#e58d3b"/><path d="M126 81q-8-22 8-26 9-2 18 2Z" fill="#f8b152"/>
<path d="m125 84 44-18" stroke="#ffe0a2" stroke-width="3"/>
<path fill="#1a2631" d="M220 125h15v12h17v3h-49v-3h17z"/>
<rect x="170" y="63" width="115" height="66" rx="4" fill="#15222f"/>
<rect x="174" y="67" width="107" height="58" rx="1" fill="url(#slscreen)"/>
<path fill="#6293b5" d="m174 107 34-21 17 10 25-17 31 16v30H174"/>
<path fill="#426486" d="M174 116q32-23 51-14t56-7v30H174"/>
<path fill="#304e6c" d="M174 106q57 26 107-1v20H174"/>
<path d="M196 113q31-3 64 1" stroke="#82baca" stroke-width="2"/>
<path fill="#c6c6bd" d="M280 123h16l-2 17h-12z"/><path stroke="#c6c6bd" stroke-width="3" d="M295 126q11 1 0 8" fill="none"/>
<path d="M329 129q-14-31 2-36 7 14-2 36m1-3q3-24 22-23-4 13-22 23m-2-3q-21-5-19-25 16 6 19 25m-2 3q-18 1-26-10 16-6 26 10m5 3q10-15 25-12-8 12-25 12" fill="#548777"/>
<path fill="#a96c53" d="M315 122h29l-4 18h-21z"/><rect x="313" y="121" width="33" height="5" rx="1" fill="#df9973"/>
<path d="M123 140h45l5-8h-44Z" fill="#fff0cc"/><path stroke="#a27e61" d="M145 140l5-8"/>
<path d="M186 182v-22q0-13 12-13h57q12 0 12 13v22" fill="#172635"/><rect x="191" y="151" width="71" height="31" rx="10" fill="#3c5566"/>`
const kitchen = `
<rect y="0" width="400" height="10" fill="#58646b"/>
<path fill="#203044" d="M0 18h75v153H0zm325 0h75v153h-75z"/><path stroke="#4d6170" stroke-width="2" d="M0 66h75M0 113h75M325 66h75m-75 47h75"/>
<path fill="#58707d" d="M2 19h71v45H2zM327 19h71v45h-71z"/><path stroke="#354753" d="M36 19v45m326-45v45"/>
<g fill="#aab4ae"><path d="M5 97h19v14H5zM31 86h12v25H31zM48 91h11v20H48z"/><path d="M331 94q4 27 31 10l4-10Z"/></g>
<rect x="84" y="81" width="232" height="4" fill="#73584a"/>
<path fill="#946c50" d="M92 80V52q0-11 11-11t11 11v28Zm12 0V60q0-9 9-9t9 9v20Z"/>
<path fill="#406559" d="M293 72q-20-10-13-21 9 6 13 21m0 0q1-21 13-24 2 14-13 24m0-2q11-10 20-6-4 8-20 6"/>
<path fill="#b0957a" d="M283 68h21l-3 13h-15Z"/>
<path stroke="#192835" stroke-width="1.5" d="M132 0v55m136-55v55"/>
<g data-glow="main"><rect width="400" height="105" fill="url(#slup)"/><path d="m105 54-84-44h358L295 54" fill="url(#slbeam)" opacity=".4"/><rect x="106" y="50" width="188" height="6" rx="3" fill="#fff4c4"/></g>
<g data-glow="other"><path d="M105 62h190l84 83H18Z" fill="url(#slbeam)"/><ellipse cx="200" cy="117" rx="181" ry="74" fill="url(#slglow)"/><rect x="106" y="57" width="188" height="7" rx="3" fill="#fff6cb"/></g>
<rect x="102" y="53" width="196" height="8" rx="3" fill="#1b2933"/><rect x="103" y="53" width="194" height="2" rx="1" fill="#546067"/>
<g fill="#243643"><rect x="65" y="110" width="63" height="71" rx="14"/><rect x="272" y="110" width="63" height="71" rx="14"/></g>
<path d="M41 150h318v10H41zM73 160h12v26H73zm242 0h12v26h-12z" fill="#684938"/>
<path d="M41 150h318l-30-14H71Z" fill="#ac8060"/>
<ellipse cx="200" cy="143" rx="161" ry="7" fill="url(#slglow)" data-glow="other"/>
<g fill="#d8c6ad"><ellipse cx="114" cy="143" rx="30" ry="3"/><ellipse cx="286" cy="143" rx="30" ry="3"/></g>
<path stroke="#3b624b" d="m200 126-17-25m17 23 10-28m-12 28-4-31m6 32 19-17" stroke-width="2" fill="none"/>
<path fill="#527e54" d="M190 111q-16-2-16-16 12 4 16 16m6-8q-13-8-6-17 10 6 6 17m8 7q-2-16 11-19 2 11-11 19m6 8q6-17 18-13-3 11-18 13"/>
<path fill="#b66547" d="M191 117h18v6q18 23-9 20-27 3-9-20Z"/>
<path fill="#29404e" d="M105 181v-16q0-13 14-13h43q14 0 14 13v16zm119 0v-16q0-13 14-13h43q14 0 14 13v16Z"/>`
export function scene(isKitchen) {
  return `<svg class="scene" viewBox="0 0 400 181" aria-hidden="true">
<defs>
<linearGradient id="slwall" x2="0" y2="1"><stop stop-color="#324b61"/><stop offset="1" stop-color="#223447"/></linearGradient>
<linearGradient id="slsky" x2="0" y2="1"><stop stop-color="#253f6a"/><stop offset="1" stop-color="#879fbc"/></linearGradient>
<linearGradient id="slscreen" x2="0" y2="1"><stop stop-color="#5a92bd"/><stop offset=".65" stop-color="#f8ceac"/></linearGradient>
<radialGradient id="slglow"><stop stop-color="#ffdd86"/><stop offset=".55" stop-color="#ffb952" stop-opacity=".55"/><stop offset="1" stop-color="#ffc169" stop-opacity="0"/></radialGradient>
<radialGradient id="slup" cy="0" r=".72"><stop stop-color="#ffedb9"/><stop offset=".52" stop-color="#ffb558" stop-opacity=".6"/><stop offset="1" stop-color="#ffc47b" stop-opacity="0"/></radialGradient>
<linearGradient id="slbeam" x2="0" y2="1"><stop stop-color="#fff3ab" stop-opacity=".84"/><stop offset="1" stop-color="#fcb440" stop-opacity=".12"/></linearGradient>
</defs>
<rect width="400" height="181" fill="url(#slwall)"/>${isKitchen ? kitchen : office}</svg>`
}
