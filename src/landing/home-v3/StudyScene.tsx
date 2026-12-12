/** GenZie at the study desk. The eyes use the site's shared pointer tracking. */
export default function StudyScene() {
  return (
    <svg viewBox="0 0 600 470" data-eyes="" aria-hidden="true" fill="none" stroke="#151515" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id="desk-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" fill="#151515" stroke="none" />
        </pattern>
        <path id="desk-spark" d="M0-25Q3-3 20 0Q3 3 0 25Q-3 3-20 0Q-3-3 0-25Z" />
      </defs>
      <ellipse cx="307" cy="413" rx="267" ry="14" fill="#161615" stroke="none"/>
      {/* Marginalia */}
      <g transform="translate(458 68) rotate(13)" strokeWidth="3">
        <path d="M0 27 89 0 60 68 41 40Z" fill="white"/>
        <path d="M41 40 89 0 31 35 29 60 47 47" fill="#c6f432"/>
        <path d="m29 60 12-20 6 7Z" fill="black"/>
      </g>
      <path d="M431 203c108 51 131-43 94-28-43 18 48 91 55 12M422 154q31-37 67-39" strokeWidth="2.5" strokeDasharray="6 9"/>
      <use href="#desk-spark" x="131" y="121" fill="#c6f432"/>
      <use href="#desk-spark" transform="translate(552 285) scale(.74)" fill="#ff8059"/>
      <use href="#desk-spark" transform="translate(175 58) scale(.53)" fill="#151515"/>
      <path d="m403 63 12-24m3 36 23-15M108 235l-30-13m39-5-16-24" strokeWidth="5"/>
      {/* Headphones and body */}
      <path d="M166 232C131 6 461-17 430 231" strokeWidth="25"/>
      <path d="M166 232C131 6 461-17 430 231" stroke="#484849" strokeWidth="15"/>
      <path d="M187 124q39-76 126-69" stroke="white" strokeWidth="3"/>
      <rect x="387" y="168" width="71" height="107" rx="34" fill="#171717" transform="rotate(-9 422 220)"/>
      <path d="M148 270C108 219 166 171 202 166C212 63 361 49 393 151C475 154 494 262 440 289Q469 355 412 400H166Q54 358 148 270Z" fill="#2546f5"/>
      <path d="M210 151q15-41 55-50" stroke="#778cff" strokeWidth="7"/>
      <path d="M160 283q-35 57 28 84l47 24h-56q-64-35-19-108" fill="url(#desk-halftone)" stroke="none"/>
      <g transform="rotate(-8 168 227)">
        <rect x="120" y="171" width="85" height="117" rx="41" fill="#151515"/>
        <rect x="114" y="172" width="75" height="112" rx="37" fill="#c6f432"/>
        <rect x="124" y="184" width="54" height="88" rx="27" fill="url(#desk-halftone)" strokeWidth="2"/>
        <path d="m158 201-25 33h15l-6 21 26-34h-16Z" fill="#151515"/>
      </g>
      <path d="M151 286q-8 68 88 45" strokeWidth="6"/>
      <rect x="225" y="319" width="39" height="21" rx="10" fill="#151515" transform="rotate(-8 244 330)"/>
      <g transform="rotate(6 329 215)">
        {[289, 364].map(x => (
          <g key={x}>
            <ellipse cx={x} cy="209" rx="37" ry="48" fill="white"/>
            <g className="m3-pupil" stroke="none">
              <ellipse cx={x+9} cy="221" rx="17" ry="23" fill="#141414"/>
              <circle cx={x+14} cy="212" r="5" fill="white"/>
            </g>
          </g>
        ))}
        <path d="M300 263q12 16 25 0" strokeWidth="5"/>
        <path d="M262 141q12-13 28-10m73 2q16 0 25 12" strokeWidth="6"/>
      </g>
      {/* Books */}
      {['#ff7850','#fff','#c6f432'].map((color,i) => (
        <g key={color} transform={`translate(${[42,60,49][i]} ${384-32*i})`}>
          <rect width="149" height="32" rx="8" fill={color}/>
          <path d="M49 5H147Q141 16 147 27H49Q41 16 49 5Z" fill="#fffdf0" strokeWidth="2"/>
          <path d="M51 13h78m-67 6h80" strokeWidth="1.4"/>
          <path d="M12 2v28m8-28v28"/>
        </g>
      ))}
      {/* Laptop */}
      <path d="M208 394H538V405Q538 416 525 416H220Q208 416 208 404Z" fill="#fff"/>
      <path d="M292 395 328 274Q331 263 343 263H562Q577 263 572 278L537 395Z" fill="#171717"/>
      <path d="M302 395 338 274Q341 263 353 263H565Q579 263 575 277L540 395Z" fill="#ebe9df"/>
      <path d="M341 287q3-16 16-16h171" stroke="white" strokeWidth="5"/>
      <path d="M234 404h20m11 0h7" />
      <g transform="translate(441 330) skewX(-13)">
        <circle r="31" fill="#c6f432"/>
        <path d="M-11-13v9M10-13v9m-27 7q17 26 34 0" strokeWidth="4"/>
      </g>
    </svg>
  );
}
