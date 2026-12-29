export function Campus() {
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  return (
    <svg className="campus" viewBox="0 0 540 210" aria-hidden="true">
      <defs>
        <pattern id="roof" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M1 0v4" stroke="#abd3ba" strokeWidth="1" />
        </pattern>
        <g id="tree">
          <path d="M0 0Q-16 0 -12 -27Q-7 -65 0 -68Q7 -66 12 -28Q17 0 0 0" />
          <path
            d="M0 8V-54M0 -12l-9 -12M0 -23l7 -12M0 -33l-5 -8"
            fill="none"
            stroke="#d0e7ce"
            strokeWidth="1.1"
          />
        </g>
        <g id="wing">
          <path fill="#82ae94" d="M0 100h138l20 30H-18Z" />
          <path fill="url(#roof)" d="M0 100h138l20 30H-18Z" />
          <path
            fill="#d0e3c9"
            stroke="#518d79"
            d="M-10 130h155v66H-10zM-13 134h160M-13 161h160M-13 165h160M-13 190h160"
          />
          {range(10).map((i) => (
            <g key={i} transform={"translate(" + i * 15 + " 0)"}>
              {[140, 170].map((y) => (
                <g key={y} transform={"translate(0 " + y + ")"}>
                  <path d="M0 16V4a4 4 0 0 1 8 0v12Z" fill="#488572" />
                  <path d="M4 0v16M0 6h8" stroke="#c1dfc5" />
                </g>
              ))}
            </g>
          ))}
        </g>
      </defs>
      <circle cx="386" cy="90" r="67" fill="#fdf1c7" />
      <path
        fill="#c6e2d4"
        d="M0 200Q90 150 135 151T230 130T335 140Q435 123 540 67V210H0"
      />
      <path fill="#a9d1bd" d="M98 206Q212 123 292 160T540 94V210Z" />
      {range(24).map((i) => (
        <use
          key={i}
          href="#tree"
          fill="#88bda4"
          transform={
            "translate(" +
            (80 + i * 21) +
            " 183) scale(" +
            (0.4 + (i % 5) * 0.13) +
            ")"
          }
        />
      ))}
      <use href="#wing" x="143" />
      <use href="#wing" x="318" />
      <g stroke="#387965" strokeWidth="1.5" fill="#e1edd4">
        <path d="M277 130V65h51v65M273 68v-5h59v5Z" />
        <path fill="#377b68" d="M278 62Q279 43 302 35Q325 42 327 62Z" />
        <path d="M302 35V12l18 6-18 4" fill="#418a72" />
        <circle cx="302" cy="85" r="12" />
        <path d="M302 76v10l6 2M273 102h58" />
        <path d="M237 195v-65l65-30 65 30v65Z" />
        <path d="M231 133l71-35 71 35Z M247 128l55-24 55 24Z" fill="#8fbea1" />
        <circle cx="302" cy="118" r="6" />
        <path fill="#276956" d="M242 138h120v55H242Z" />
        {range(6).map((i) => (
          <path
            key={i}
            transform={"translate(" + (244 + i * 21) + " 138)"}
            d="M-3 0H13V5H10V48H13V54H-3V48H0V5H-3Z"
          />
        ))}
        <path d="M232 133h140v6H232Z M236 192h132v5H236Z M229 197h146v5H229Z M222 202h160v6H222Z" />
      </g>
      {[85, 108, 131, 160, 197, 412, 448, 469, 492, 521].map((x, i) => (
        <use
          href="#tree"
          key={x}
          transform={
            "translate(" + x + " 202) scale(" + (0.65 + (i % 4) * 0.3) + ")"
          }
          fill={["#70ab89", "#489478", "#226954"][i % 3]}
        />
      ))}
      <path
        fill="#30735d"
        d="M12 210q70-11 110-9q34-30 61-6q26-17 56 15H12M368 210q34-34 61-13q27-23 48-5q26-23 63-14v32Z"
      />
      <path
        fill="none"
        stroke="#578876"
        strokeWidth="1.7"
        d="M158 67q8 0 11 6q3-6 10-6M187 49q6 0 9 5q2-5 8-5M425 44q6 0 9 5q2-5 8-5"
      />
    </svg>
  );
}
