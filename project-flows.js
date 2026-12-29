// Each key matches data-flow on the project in both the archive and Selected Works.
// The drawings use portfolio content only. Text below each drawing is the accessible explanation.
window.projectFlows = (() => {
    const ink = '#171714', paper = '#faf7ec', blue = '#203fee', lime = '#d2ff3d';
    const orange = '#ff702e', sky = '#b6e3ff', pink = '#ffbad6', lilac = '#c6b5ff';
    const rect = (x, y, w, h, fill, r = 0, stroke = ink) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
    const circle = (x, y, r, fill, stroke = ink) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
    const path = (d, fill = 'none', stroke = ink, width = 2.5) =>
        `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
    const text = (x, y, title, size = 18, fill = ink, font = '') =>
        `<text x="${x}" y="${y}" fill="${fill}" stroke="none" font-size="${size}" class="${font}">${title}</text>`;
    const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
    const motion = (effect, art) => `<g data-effect="${effect}">${art}</g>`;
    const draw = (d, color = ink, width = 3) => motion('draw', path(d, 'none', color, width));
    const pill = (x, y, w, title, fill = paper, angle = 0) => group(`translate(${x} ${y}) rotate(${angle})`,
        rect(-w/2, -15, w, 34, ink, 17) + rect(-w/2, -18, w, 34, fill, 17) +
        text(0, 5, title, 17, fill === blue || fill === ink ? paper : ink));
    const windowFrame = (x, y, w, h, fill = paper) =>
        rect(x + 3, y + 4, w, h, ink, 10) + rect(x, y, w, h, fill, 10) +
        path(`M${x} ${y + 21}h${w}`) +
        [orange, lime, blue].map((c, i) => circle(x + 12 + i * 12, y + 11, 3.3, c, 'none')).join('');
    const spark = (x, y, color = paper, scale = 1) => group(`translate(${x} ${y}) scale(${scale})`,
        path('M0 -23Q2 -1 20 0Q2 2 0 23Q-2 2 -20 0Q-2 -1 0 -23Z', color));
    const check = (x, y, r = 13) => group(`translate(${x} ${y}) scale(${r / 13})`,
        circle(0, 0, 13, lime) + path('M-6 0l4 4 8-9', 'none', ink, 3.5));
    const bars = (x, base, widths, color = blue, step = 18) =>
        widths.map((h, i) => motion('rise', rect(x + i * step, base - h, step - 5, h, color, 3))).join('');
    const pin = (x, y, fill) => group(`translate(${x} ${y})`,
        path('M0 0C-4 -8 -19 -22 -19 -34a19 19 0 0 1 38 0C19 -22 4 -8 0 0Z', fill) +
        circle(0, -34, 7, paper));
    const hill = (x, y, s) => group(`translate(${x} ${y}) scale(${s})`,
        path('M-100 40L-20 -37L-6 -29L8 -32L22 -22L100 40Z', blue) +
        path('M-60 2L-20 -37L-6 -29L8 -32L22 -22L52 2L18 -5L7 6L-9 -13L-29 -4L-25 -17Z', paper));
    const phone = (x, y, w, h, fill) =>
        rect(x+3, y+4, w, h, ink, 16) + rect(x, y, w, h, fill, 16) +
        rect(x+w/2-13, y+7, 26, 4, ink, 2, 'none') + path(`M${x+w/2-11} ${y+h-8}h22`);
    const heart = (x,y) => group(`translate(${x} ${y})`,
        path('M0 12C-39 -13 -8 -25 0 -10C8 -25 39 -13 0 12Z', orange));

    return {
        dds: {
            label: 'Saturday sessions', color: lilac,
            copy: 'Every Saturday, a guest “Chef” leads a free discussion. Members share what they know, ask questions and learn from one another.',
            art: () =>
                motion('left', group('rotate(-8 100 111)',
                    rect(30, 46, 148, 134, ink, 10) + rect(30, 40, 148, 134, paper, 10) +
                    rect(30, 40, 148, 38, orange, 9) + path('M59 28V50M148 28V50', 'none', ink, 7) +
                    text(104, 147, 'SAT', 72, ink, 'display'))) +
                motion('pop', path('M178 24h168q14 0 14 14v41q0 14 -14 14h-96l-30 21 4-21h-46q-14 0-14-14V38q0-14 14-14Z', lime) +
                    text(261, 66, 'Chef-led talk', 22)) +
                motion('right', path('M225 125H340Q354 125 354 139V163Q354 177 340 177H327L332 196 306 177H225Q211 177 211 163V139Q211 125 225 125Z', blue) +
                    text(282, 158, 'Open Q&amp;A', 20, paper)) +
                motion('spin', spark(179, 156, paper, .88))
        },
        solar: {
            label: 'Solar applications', color: sky,
            copy: 'Applicants enter rooftop capacity and upload documents. Reviewers check the application and regional quota, then track approved installations on a map.',
            art: () =>
                motion('rise', circle(81, 65, 42, orange)) +
                path('M-10 159Q90 98 210 148T390 113V230H-10Z', lime) +
                motion('left', path('M32 94L77 60H159L190 98V159H32Z', paper) +
                    path('M13 106L70 53H160L107 106Z', blue) +
                    path('M29 88H125M49 70H144M45 106L100 53M78 106L131 53', 'none', paper, 2) +
                    rect(53, 124, 28, 35, orange) + rect(129, 109, 33, 25, sky) + path('M145 109V134')) +
                draw('M175 55Q232 1 278 55M263 55H278L275 40') +
                motion('right', group('rotate(6 296 115)', rect(241, 69, 108, 105, paper, 6) +
                    path('M247 131L277 91 310 124 343 83M268 169L329 105', 'none', lilac, 11))) +
                motion('drop', pin(295, 125, orange)) +
                motion('pop', pill(97, 175, 113, 'Apply', paper, -3)) +
                motion('pop', pill(291, 174, 125, 'Track site', lime, 3))
        },
        energy: {
            label: 'Operations', color: lime,
            copy: 'EV registrations, renewable energy certificates and rooftop solar requests share one back office. Teams compare performance, review requests and export reports.',
            art: () =>
                motion('left', pill(75, 41, 83, 'EV', paper, -4)) +
                motion('left', pill(75, 106, 102, 'REC', orange)) +
                motion('left', pill(75, 171, 104, 'Solar', sky, 4)) +
                draw('M118 41H138Q148 41 148 51V161Q148 171 138 171H129M127 106H191M182 97L191 106 182 115') +
                motion('right', windowFrame(199, 26, 157, 162) + text(277, 76, 'Dashboard', 19)) +
                bars(220, 161, [28, 47, 33, 68, 57], blue, 24) +
                motion('pop', check(337, 154, 19))
        },
        survey: {
            label: 'Field survey', color: paper,
            copy: 'A coordinator assigns a work order. The field agent records findings and uploads documents. The dashboard updates as results come in, ready for Excel export.',
            art: () =>
                motion('left', group('rotate(-6 86 107)', rect(31, 29, 126, 155, lilac, 12) +
                    rect(44, 42, 100, 130, paper, 5) + rect(66, 21, 55, 24, orange, 6) +
                    text(94, 76, 'Survey', 20) + path('M80 101H128M80 126H115M80 151H124'))) +
                [0,1,2].map(i => motion('pop', check(62 + i*3, 105 + i*25, 10))).join('') +
                draw('M166 105H211M203 96L212 105 203 114') +
                motion('right', rect(224, 34, 129, 141, blue, 14) + text(288, 66, 'Results', 19, paper)) +
                bars(241, 146, [26,42,28,63], lime, 25) +
                motion('pop', pill(301, 172, 111, 'Excel ↗', orange, -6))
        },
        miv: {
            label: 'Report approval', color: '#ffdbad',
            copy: 'MIV brings reports from legacy systems into one microfrontend. A request passes through verification before an authorized reviewer signs off.',
            art: () =>
                motion('left', group('rotate(-7 109 109)', rect(48, 26, 134, 162, paper, 7) +
                    text(115, 60, 'Report', 21) + path('M67 78H161M67 96H146M67 114H158M67 132H132') +
                    path('M72 158Q99 117 89 158Q109 137 107 155L140 151', 'none', blue, 3))) +
                draw('M206 41V172', blue, 4) +
                [ ['Request', paper], ['Verify', lilac], ['Authorize', lime] ].map(([title, fill], i) =>
                    motion('pop', circle(206, 42 + i*64, 7, blue) + pill(288, 42+i*64, 130, title, fill))).join('') +
                motion('stamp', check(155, 147, 28))
        },
        porting: {
            label: 'Module Federation', color: lilac,
            copy: 'The host loads NEWITO through Module Federation. Teams assign work orders and monitor progress without leaving the host application.',
            art: () =>
                motion('right', windowFrame(128, 21, 227, 169) + text(242, 71, 'Host application', 20) +
                    rect(145, 84, 44, 88, sky, 5) + path('M156 101H177M156 114H171M156 127H179')) +
                motion('left', text(65, 70, 'Module', 19) + text(65, 91, 'Federation', 18)) +
                draw('M26 134H123Q140 134 140 151V164Q140 178 161 178H214M204 169L214 178 204 187', blue, 4) +
                motion('dock', rect(202, 84, 137, 88, lime, 9) + text(271, 120, 'NEWITO', 27, ink, 'display') +
                    text(270, 149, 'Work orders', 16)) + motion('pop', check(335, 88, 17))
        },
        clinic: {
            label: 'Clinic visit', color: sky,
            copy: 'Staff register a visit and update the patient’s record. The same system keeps medicine inventory and transaction reports available to the clinic team.',
            art: () =>
                motion('rise', path('M55 67V37Q55 22 71 22H156L181 45H312Q325 45 325 61V171H55Z', orange)) +
                motion('drop', group('rotate(5 200 103)', rect(162, 22, 139, 127, paper, 5) +
                    path('M179 44H269M179 59H252M179 74H282'))) +
                motion('rise', path('M36 79Q33 66 48 66H332Q346 66 344 79L324 174Q322 185 310 185H68Q57 185 55 174Z', paper) +
                    text(218, 114, 'Patient file', 24)) +
                motion('pop', circle(100, 119, 31, blue) + path('M100 101V137M82 119H118', 'none', paper, 11)) +
                draw('M153 141H183L191 128 201 157 213 136 222 141H297', orange, 4) +
                motion('pop', pill(266, 176, 138, 'Visit logged', lime, -5))
        },
        mining: {
            label: 'Mine operations', color: '#ffcc75',
            copy: 'Teams record coal production, fuel use and fleet servicing alongside financial entries. Managers can compare production, sales and revenue in real time.',
            art: () =>
                path('M-10 101L33 93 33 68H95V47H160V28H212V224H-10Z', orange) +
                path('M0 173H380V220H0Z', ink) +
                motion('left', path('M27 106L47 80 66 84 88 69 117 98 124 115Z', ink) +
                    path('M13 99H131L112 140H39Z', lime) +
                    path('M38 141H135V100H173L192 128V155H38Z', paper) +
                    path('M148 110H169L180 128H148Z', sky) +
                    [66, 156].map(x=>circle(x, 154, 20, ink) + circle(x, 154, 10, paper)).join('')) +
                motion('right', rect(206, 21, 153, 132, paper, 11) + text(282, 51, 'Production', 19)) +
                bars(222, 131, [23, 44, 29, 51, 64], blue, 25) +
                motion('pop', text(192, 201, 'Fleet  /  Coal  /  Finance', 19, paper))
        },
        geotour: {
            label: 'Visitor experience', color: pink,
            copy: 'Visitors explore the Batur company profile with background music. The page adapts its layout to the screen, from a wide desktop view to a phone.',
            art: () =>
                motion('left', windowFrame(21, 25, 264, 153, sky) + circle(206, 94, 34, orange) +
                    hill(151, 125, 1.14) + path('M22 145Q100 119 163 146T284 139V171Q284 178 277 178H28Q22 178 22 171Z', lime) +
                    text(106, 85, 'BATUR', 37, ink, 'display')) +
                motion('right', group('rotate(6 301 129)', phone(257, 52, 94, 141, paper) +
                    rect(265, 75, 78, 97, sky, 5) + hill(304, 129, .36) +
                    text(303, 107, 'BATUR', 22, ink, 'display'))) +
                motion('spin', circle(82, 164, 30, ink) + circle(82, 164, 18, blue, paper) + circle(82, 164, 5, lime)) +
                motion('pop', spark(328, 39, paper, .85))
        },
        fire: {
            label: 'Replacement cycle', color: '#ffb792',
            copy: 'The team tracks when each fire extinguisher needs replacement. Automatic reminders flag upcoming dates so staff can plan the next replacement.',
            art: () =>
                motion('left', rect(27, 40, 167, 145, paper, 13) + rect(27, 40, 167, 39, lime, 10) +
                    path('M62 27V52M159 27V52', 'none', ink, 8) +
                    text(111, 68, 'Schedule', 18) +
                    Array.from({ length: 15 }, (_, n) => circle(55+n%5*28, 103+Math.floor(n/5)*28, 5, ink)).join('')) +
                motion('stamp', circle(139, 131, 15, orange) + text(139, 139, '!', 22)) +
                draw('M191 95Q209 74 233 89M225 75L234 89 219 94') +
                motion('rise', rect(251, 59, 66, 121, orange, 23) + rect(251, 94, 66, 54, paper, 3) +
                    rect(274, 43, 19, 16, ink) + path('M252 45H313L287 29H276V45', ink) +
                    path('M288 42Q349 31 341 114', 'none', ink, 8) +
                    path('M333 103H349L354 138H327Z', ink) + text(284, 134, '!', 38, ink, 'display')) +
                motion('pop', pill(282, 174, 139, 'Reminder', blue, -5))
        },
        wedding: {
            label: 'Guest experience', color: pink,
            copy: 'Guests open the invitation and see the countdown. They can leave a message that appears in real time or scan the QR code to send a wedding gift.',
            art: () =>
                path('M83 100L190 19 297 100V188H83Z', orange) +
                motion('rise', group('rotate(-5 190 90)', rect(106, 29, 168, 147, paper, 7) +
                    text(191, 69, 'Wedding day', 27, blue, 'hand') + text(190, 100, 'Countdown', 19))) +
                path('M83 100L190 155 297 100V188H83Z', paper) +
                path('M83 188L190 137 297 188Z', lilac) + motion('pop', heart(190, 147)) +
                motion('left', pill(69, 122, 115, 'Messages', lime, -9)) +
                motion('right', pill(312, 81, 103, 'QR gift', blue, 9)) +
                motion('spin', spark(47, 56, paper, .9) + spark(337, 154, paper, .8))
        },
        savings: {
            label: 'Group savings', color: lime,
            copy: 'Admins record dues, income and expenses. The dashboard shows the updated balance to the whole group, while members have read-only access.',
            art: () =>
                motion('drop', path('M120 15H278V200L265 191 252 200 239 191 226 200 213 191 200 200 187 191 174 200 161 191 148 200 135 191 120 200Z', paper) +
                    text(199, 51, 'KAS KITA', 29, ink, 'display') + path('M132 62H266M132 137H266')) +
                motion('left', text(183, 91, 'Dues', 18) + text(244, 91, '+', 23, blue)) +
                motion('left', text(183, 121, 'Expenses', 18) + text(244, 121, '−', 24)) +
                motion('pop', rect(135, 148, 128, 30, lilac, 6) + text(199, 170, 'Balance', 18)) +
                motion('pop', pill(72, 65, 109, 'Admin', orange, -10)) +
                motion('right', pill(309, 159, 117, 'Members', blue, 8)) +
                motion('spin', circle(62, 150, 27, orange) + text(62, 157, 'Rp', 22))
        },
        nizara: {
            label: 'Page generation', color: lilac,
            copy: 'Enter product details and pick a language. Nizara sends the brief to LLaMA 3.3 via Groq, then previews the generated headlines, benefits and call to action in your chosen theme.',
            art: () =>
                motion('left', group('rotate(-6 72 104)', rect(17, 48, 110, 120, paper, 8) +
                    text(72, 80, 'Brief', 23) + path('M35 96H106M35 110H94M35 124H104M35 138H71'))) +
                draw('M128 105H225M216 95L226 105 216 115', blue, 4) +
                motion('spin', spark(174, 105, lime, 1.61)) +
                motion('pop', text(174, 167, 'Groq', 19)) +
                motion('right', windowFrame(233, 17, 126, 175) + text(297, 70, 'Sales page', 18)) +
                motion('rise', rect(247, 82, 98, 37, orange, 5) + path('M247 133H343M247 143H321') +
                    rect(247, 155, 75, 23, blue, 11) + text(284, 172, 'CTA', 15, paper))
        },
        rtr: {
            label: 'Architecture', color: sky,
            copy: 'The host application loads RTR through Vite Module Federation. RTR uses Vue.js and TypeScript for its interface, Pinia for state, and live data from SAP.',
            art: () =>
                motion('drop', windowFrame(82, 12, 216, 63) + text(190, 61, 'Host application', 20)) +
                draw('M190 79V154M181 145L190 155 199 145', blue, 4) +
                motion('pop', pill(190, 114, 232, 'Vite Module Federation', blue, -3)) +
                motion('rise', pill(190, 178, 163, 'RTR frontend', lime)) +
                motion('right', path('M296 178H274M282 170L274 178 282 186') +
                    rect(302, 159, 62, 37, orange, 7) + text(333, 184, 'SAP', 19)) +
                motion('spin', spark(47, 61, paper) + spark(331, 88, paper, .65))
        },
        dispatch: {
            label: 'Work orders', color: '#c2e5ca',
            copy: 'Dispatchers assign work orders and view the job site and technician positions on a Leaflet map. They can reassign a task and monitor progress from the dashboard.',
            art: () =>
                path('M75 -20L127 97 73 237M-25 70L103 117 195 76 422 118M161 -10L239 235M358 -6L309 107 392 209M-32 183L390 151', 'none', paper, 17) +
                path('M235 -23Q328 60 252 126T263 236', 'none', sky, 26) +
                motion('drop', pin(74, 125, blue) + pill(78, 162, 131, 'Technician', paper, -4)) +
                draw('M74 125L110 136 190 97 245 109 272 68 308 77', blue, 5) +
                motion('drop', pin(308, 77, orange) + pill(304, 120, 114, 'Job site', lime, 5)) +
                motion('pop', check(308, 43, 12))
        },
        portal: {
            label: 'Self-service', color: '#ffdaab',
            copy: 'Customers select an electricity service, estimate the fee and apply online. The portal also lets EV owners register a home charger and track their application.',
            art: () =>
                motion('left', group('rotate(-6 97 108)', phone(41, 16, 111, 182, blue) +
                    path('M111 43L69 99H94L81 136L127 78H100Z', lime) + text(96, 164, 'PLN', 25, paper, 'display'))) +
                draw('M194 43V174', blue, 4) +
                ['Select service', 'Estimate fee', 'Apply online'].map((label, i) =>
                    motion('pop', check(194, 43 + i*64, 12) +
                        pill(286, 43+i*64, 144, label, [paper, lilac, lime][i], i === 2 ? -4 : 0))).join('')
        }
    };
})();
