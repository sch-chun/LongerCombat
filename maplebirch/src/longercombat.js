// ── Maplebirch Framework integration ─────────────────────────
// LongerCombat is a port of emicoto's LongerCombat 1.3.0 that depends on the
// Maplebirch Framework (秋枫白桦框架) instead of Simple Frameworks.
// Maplebirch deliberately disables Simple Frameworks and only keeps the
// `simpleFrameworks.addto` / `TimeEvent` shims, so `iMod`, `TimeHandle`,
// `:postApplyZone` and `#addAfterMsg` are replaced with native Maplebirch APIs.
const LC_DEFAULTS = {
    mult      : 2.5,
    midEjac   : true,
    ejacRate  : 80,
    moreRate  : 25,
    moreTimes : 3,
    time      : 1,
    reduceStressTrauma : false,
    stressTraumaRate   : 50
};

// Register defaults into $options.maplebirch.LongerCombat (framework merges
// missing keys into existing saves without overwriting player choices).
try {
    if (typeof maplebirch !== 'undefined' && maplebirch.var?.options?.define) {
        maplebirch.var.options.define('LongerCombat', LC_DEFAULTS);
    }
} catch (err) {
    console.warn('LongerCombat: failed to register Maplebirch options', err);
}

// Return the live config object, filling any missing defaults.
function lcConfig() {
    const opts = (typeof V !== 'undefined' && V.options) ? (V.options.maplebirch ??= {}) : null;
    if (!opts) return { ...LC_DEFAULTS };
    opts.LongerCombat ??= {};
    const cfg = opts.LongerCombat;
    for (const key of Object.keys(LC_DEFAULTS)) {
        if (cfg[key] === undefined) cfg[key] = LC_DEFAULTS[key];
    }
    return cfg;
}

// Migrate settings saved by the old Simple Framework version
// ($iModConfigs.longerCombat) once when a save is loaded/started.
function lcMigrateLegacyConfig() {
    try {
        const legacy = V.iModConfigs?.longerCombat;
        const opts = V.options?.maplebirch;
        if (legacy && typeof legacy === 'object' && opts) {
            opts.LongerCombat ??= {};
            for (const key of Object.keys(LC_DEFAULTS)) {
                if (opts.LongerCombat[key] === undefined && legacy[key] !== undefined) {
                    opts.LongerCombat[key] = legacy[key];
                }
            }
            delete V.iModConfigs.longerCombat;
        }
        if (V.iModConfigs?.longerMult !== undefined) delete V.iModConfigs.longerMult;
    } catch (err) {
        console.warn('LongerCombat: legacy config migration failed', err);
    }
}

maplebirch.on(':variable', () => {
    lcMigrateLegacyConfig();
});

// ── Optional: reduce stress/trauma gains in non-consensual combat ──
// Returns the multiplier (0..1) to apply to positive stress/trauma gains,
// or 1 when the option is off or the current scene is not a non-consensual
// combat.
function lcCombatGainScale() {
    try {
        const cfg = lcConfig();
        if (!cfg.reduceStressTrauma) return 1;
        if (V.combat != 1 || V.consensual == 1) return 1;
        const rate = Number(cfg.stressTraumaRate);
        if (!Number.isFinite(rate)) return 1;
        return Math.max(0, Math.min(100, rate)) / 100;
    } catch (err) {
        return 1;
    }
}

// Scale the first argument of a macro call (only when it is a positive gain).
function lcScaleGainArg(context, scale) {
    if (!context || !Array.isArray(context.args) || context.args.length === 0) return;
    const amount = Number(context.args[0]);
    if (!Number.isFinite(amount) || amount <= 0) return;
    context.args[0] = amount * scale;
}

function lcWrapMacro(name, wrapper) {
    try {
        if (maplebirch.tool?.macro?.wrap) {
            maplebirch.tool.macro.wrap(name, wrapper, 'storyready');
        } else if (maplebirch.tool?.wrap) {
            maplebirch.tool.wrap(name, wrapper);
        }
    } catch (err) {
        console.warn(`LongerCombat: failed to wrap macro "${name}"`, err);
    }
}

(function installStressTraumaScale() {
    if (typeof maplebirch === 'undefined') return;

    // All positive gains through the DoL stat macros are scaled at the source,
    // so `<<gstress>>` / `<<gtrauma>>` diff displays stay consistent.
    for (const name of ['stress', 'trauma', 'combattrauma', 'straighttrauma']) {
        lcWrapMacro(name, function (next) {
            const scale = lcCombatGainScale();
            if (scale < 1) lcScaleGainArg(this, scale);
            return next();
        });
    }

    // The `violence` widget adds stress with a direct `<<set $stress += ...>>`
    // (bypassing the stress macro). Scale its positive stress delta after the
    // widget runs; its trauma gain still goes through the wrapped `combattrauma`.
    lcWrapMacro('violence', function (next) {
        const scale = lcCombatGainScale();
        if (scale >= 1) return next();
        const before = Number(V.stress) || 0;
        const result = next();
        const delta = (Number(V.stress) || 0) - before;
        if (delta > 0) {
            V.stress = before + delta * scale;
            try {
                window.statChange?.stressClamp?.();
            } catch (err) {
                console.warn('LongerCombat: stressClamp failed', err);
            }
        }
        return result;
    });
})();

// Maplebirch may evaluate a link-zone widget more than once while displaying
// one passage (`:storyready` + `:passagedisplay`, or re-applies).  longerCombat
// mutates V/T state, so compute its output once per passage and reuse it.
let lcRenderCache = null;
maplebirch.on(':passageinit', () => {
    lcRenderCache = null;
});

function simpleEjaculation() {
    let html = '';
    for (let i = 0; i < V.enemynomax; i++) {
        if (V.NPCList[i].stance == 'defeated') continue;

        if (V.consensual == 1) wikifier('famesex', 1);
        else wikifier('famerape', 1);

        wikifier('personselect', i);

        if (wearingCondom(i)) {
            if (V.NPCList[i]?.condom?.state == 'defective') T.condomResult = 'leaked';
            else if (V.NPCList[i]?.condom?.state == 'sabotaged') T.condomResult = 'sabotaged';
            else T.condomResult = 'contained';
        }
        else {
            T.condomResult = 'none';
        }

        if (T.condomResult == 'contained') {
            T.nn = i;
            const _html = wikifier('genericCondomEjaculation').textContent;
            html += `${_html.replace(/\t/g, '').trim()}<br><br>`;
            return;
        }

        if (V.NPCList[i].penis.includes('vagina') || V.NPCList[i].penis.includes('anus') || V.NPCList[i].penis.includes('mouth')) {
            let words = [];
            let _html = '';
            let more;
            
            switch (V.NPCList[i].penis) {
            case 'vagina':
            case 'vaginadouble':
                wikifier('vaginalejacstat');
                wikifier('bodyliquid', 'vagina', 'semen');
                if (typeof window.combatInseminate === "function") {
                    // 0.5.12+ new pregnancy system: the macro works everything out from the fight state
                    wikifier('combatInseminate', i);
                }
                else {
                    wikifier('recordVaginalSperm', 'pc', `$NPCList[${i}]`, `($enemytype is "man" ? "human" : $NPCList[${i}].type)`);
                    wikifier('recordSperm', `{target: "pc", spermOwner: $NPCList[${i}], spermType: $enemytype is "man" ? "human" : $NPCList[${i}].type, rngModifier: 50}`);
                }
                words = [
                    lanSwitch(`"Your <<pussy>> is so good, damn, I'm cumming!" As $NPCList[${i}].fullDescription thrust, <<he>> ejaculate deep into your womb.`,
                              `"你的<<pussy>>实在太舒服了，该死，要射了。" $NPCList[${i}].fullDescription 一边抽插着，一边在你子宫深处射出了种子液。`),
                        
                    lanSwitch(`<<He>> grabs your hair and thrusts <<his>> $NPCList[${i}].penisdesc deep into your <<pussy>> as <<he>> cums. You feel semen splash inside.`,
                              `<<He>>拉住你的头发并用<<his>>的$NPCList[${i}].penisdesc深深地在你<<pussy>>里灌注精液。你感觉到大量的精液在从你体内迸溅而出。`),
                        
                    lanSwitch(`<<He>> <span class="purple">grasps your throat</span> and pounds <<his>> $NPCList[${i}].penisdesc into you as <<he>> cums. Semen fills your <<pussy>> as you gasp for air.`,
                              `<<He>><span class="purple">紧紧地握紧你的喉咙</span>并用<<his>>$NPCList[${i}].penisdesc重重地插入你的子宫深处射精。趁着精液灌满了你的<<pussy>>的空档，你大大喘了口气。`)
                ];

                more = true;
                _html = words.random();

                if (V.NPCList[i].penissize >= 4) {
                    wikifier('thighejacstat');
                    wikifier('vaginalentranceejacstat');
                    wikifier('bodyliquid', 'thigh', 'semen');
                    wikifier('bodyliquid', 'vaginaoutside', 'semen');
                }
                break;
            case 'anus':
            case 'anusdouble':
                // V.thirst -= 200
                wikifier('hunger', -200);
                wikifier('analejacstat');
                wikifier('bodyliquid', 'anus', 'semen');
                if (typeof window.combatInseminate === "function") {
                    wikifier('combatInseminate', i);
                }
                else {
                    wikifier('recordAnusSperm', 'pc', `$NPCList[${i}]`, `($enemytype is "man" ? "human" : $NPCList[${i}].type)`);
                }
                words = [
                    lanSwitch(`"Your ass is so good, damn, I'm cumming!" As $NPCList[${i}].fullDescription thrust, <<he>> ejaculate deep into your anal.`,
                              `"你的菊穴实在太舒服了，该死，要射了。" $NPCList[${i}].fullDescription 一边抽插着，一边在你肠道深处射出了种子液。`),
                        
                    lanSwitch(`<<He>> grabs your hair and thrusts <<his>> $NPCList[${i}].penisdesc deep into your ass as <<he>> cums. You feel semen splash inside.`,
                              `<<He>>拉住你的头发并用<<his>>的$NPCList[${i}].penisdesc深深地在你菊穴里灌注精液。你感觉到大量的精液在从你肠内迸溅而出。`),
                        
                    lanSwitch(`<<He>> <span class="purple">grasps your throat</span> and pounds <<his>> $NPCList[${i}].penisdesc into you as <<he>> cums. Semen fills your anus as you gasp for air.`,
                              `<<He>><span class="purple">紧紧地握紧你的喉咙</span>并用<<his>>$NPCList[${i}].penisdesc重重地插入你的肠道深处射精。趁着精液灌满了你的肠道的空档，你大大喘了口气。`)
                ];

                more = true;
                _html = words.random();

                break;
            case 'mouth':
                V.thirst -= 200;
                wikifier('hunger', -200);
                wikifier('oralejacstat');
                wikifier('cumswallow', V.NPCList[i].type, null, npcSemenMod(V.NPCList[i].penissize));

                _html = lanSwitch('<<He>> moans in plesure and ejaculates a big amount of cum to your throat as <<he>>\'s fucking your mouth.',
                                  '<<He>>舒服地呻吟着，一边操弄你的嘴巴一边将大量的精液射进你的喉咙。');
                    
                more = true;
                break;

            case 'vaginaentrance':
            case 'vaginaentrancedouble':
            case 'vaginaimminent':
            case 'vaginaimminentdouble':
                wikifier('vaginalentranceejacstat');
                wikifier('bodyliquid', 'vaginaoutside', 'semen');
                wikifier('bodyliquid', 'thigh', 'semen');
                if (typeof window.combatInseminate === "function") {
                    wikifier('combatInseminate', i);
                }
                else {
                    wikifier('recordSperm', `{target: "pc", spermOwner: $NPCList[${i}], spermType: $enemytype is "man" ? "human" : $NPCList[${i}].type, rngModifier: 15, rngType: "canWash"}`);
                }

                _html = lanSwitch(`While <<He>> is still rubbing <<his>> $NPCList[${i}].penisdesc on your <<pussy>>, as moan <<he>> cum out a small amount of semen to coat on your <<pussy>>.`,
                                  '<<He>>还在外部磨蹭着的时候，舒服地射出少量精液涂抹在你的<<pussy>>上。');
                break;
                
            case 'anusentrace':
            case 'anusentrancedouble':
            case 'anusimminent':
            case 'anusimminentdouble':
                wikifier('bottomejacstat');
                wikifier('bodyliquid', 'bottom', 'semen');
                wikifier('bodyliquid', 'thigh', 'semen');
                wikifier('hunger', -200);

                _html = lanSwitch(`While <<He>> is still rubbing <<his>> $NPCList[${i}].penisdesc on your butts, as moan <<he>> cum out a small amount of semen to coat on your cheeks.`,
                                  '<<He>>还在外部磨蹭着的时候，舒服地射出少量精液涂抹在你的股沟上。');
            }
            
            // V.hygiene += 500
            wikifier('ejacstat');

            if (_html.length > 0 && more) {
                words = [
                    lanSwitch(`Even <<he>> just cum but <<his>> $NPCList[${i}].penisdesc still hard, hard enough to continues fuck you.`,
                              `明明射了但<<his>>的$NPCList[${i}].penisdesc依旧坚挺，继续操弄着你。`),
                    lanSwitch(`Even those <<he>> still not satisfied, <<his>> $NPCList[${i}].penisdesc even fucks harder and harder, with a low growls he continues to shake his hips and fuck you hard.`,
                              `即使如此<<he>>依然不满足，<<his>>的$NPCList[${i}].penisdesc甚至越战越猛，越战越坚挺，他低吼一声继续摆动腰身狠狠地操干你。`),
                    lanSwitch('Although he has just cum, but <<he>> quickly recovers and vigorously slaps your ass then continues <<his>> move.',
                              '虽然刚射精，但<<he>>很快又恢复了过来，大力拍了拍你的屁股然后继续刚才的动作。')
                ];

                _html += `${words.random()}<br><br>`;
            }
            else if (_html.length > 0) {
                _html += '<br><br>';
            }

            html += _html;
        }

        if (!V.gloryhole  && (V.NPCList[i].penis.includes('penis') || V.NPCList[i].penis == 0)) {
            // V.hygiene += 500
            wikifier('tummyejacstat');
            wikifier('ejacstat');
            wikifier('bodyliquid', 'tummy', 'semen');
        }
    }

    const whitelistnpc = ['Avery', 'Briar', 'Darryl', 'Eden', 'Harper', 'Landry', 'Morgan', 'Whitney', 'Remy', 'Wren'];
    // Simple Framework polyfilled Array.prototype.has; Maplebirch does not.
    if (html.length > 2 && !whitelistnpc.some(name => V.npc.includes(name))) {
        console.log(html);
        T.outputHtml += html;
    }
}

function longerCombat() {
    if (lcRenderCache !== null) return lcRenderCache;

    if (V.combat == 1 && V.stalk !== true) {
        const { mult, ejacRate, midEjac, moreRate, moreTimes } = lcConfig();

        if (!setup.longerCombat) {
            console.log('longer combat is running.');
            setup.longerCombat = true;
        }

        if (V.lastejaculated == undefined) {
            V.lastejaculated = 0;
            V.overEjaculated = 0;
        }

        if (V.enemyarousalmax % 100 == 0) {
            V.enemyarousalmax = V.enemyarousalmax * mult + random(1, 99) + Math.random();
        }

        T.outputHtml = '';

        if (Math.floor(V.enemyarousal / 500) > Math.floor(V.lastejaculated / 500) && V.NPCList[0].penis && V.NPCList[0].penis !== 'none') {
            V.lastejaculated = V.enemyarousal;
            if (midEjac == true && random(100) <= ejacRate) {
                simpleEjaculation();
                V.finish = 0;
                T.endcombat = 0;
            }
        }

        if (random(100) < moreRate && V.enemyarousal / V.enemyarousalmax >= 0.9 && V.overEjaculated < moreTimes) {
            V.enemyarousal = V.enemyarousal - (V.enemyarousalmax * 0.3 + random(50, 500));
            V.finish = 0;
            T.endcombat = 0;
            V.overEjaculated++;

            const story = window.SugarCube?.Story ?? window.Story;
            const source = story.get(V.passage).text;
            const result = source.match(/<<link(.+)(Next|继续)([\s\S]*?)>>(.+|)<<\/link>>/);
            let code = '';
            if (result[4] && result[4].length > 0) {
                code = result[4];
            }
            console.log('one more time from longer combat!', V.passage, result);

            T.outputHtml += lanSwitch(
                `"You are so great, we should do one more time!" ${V.enemynomax > 1 ?  'they say' : '<<person1>><<person>> says'}.`,
                `“你太棒了，我们应该再来一次！”${V.enemynomax > 1 ? '他们' : '<<person1>><<person>>'}说道。`);
            
            T.outputHtml += '<br><br>';

            setTimeout(() => {
                new Wikifier(null, `<<replace span#next>><<link ${lanSwitch('Next', '继续')} $passage>>${code}<</link>><</replace>>`);
            }, 60);
        }

        // The macro is mounted in Maplebirch's BeforeLinkZone, so its returned
        // HTML is rendered right before the action links (same placement the
        // old Simple Framework #addAfterMsg append produced).
        const output = T.outputHtml || '';
        T.outputHtml = '';
        lcRenderCache = output;
        return output;
    }
    else {
        setup.longerCombat = false;
        V.lastejaculated = undefined;
        V.overEjaculated = undefined;
    }

    lcRenderCache = '';
    return '';
}

maplebirch.tool.defineS('longerCombat', longerCombat);

// ── Maplebirch registrations ─────────────────────────────────
// Options page: 选项 → 模组设置 → 更长遭遇战
maplebirch.tool.addTo('Options', 'longerCombatConfig');
// Combat-passage output: rendered before the action links.
maplebirch.tool.addTo('BeforeLinkZone', 'longerCombat');

// Per-turn combat time flow. Maplebirch's onBefore hook receives a mutable
// `data.passed` (seconds); writing it changes the time that will be passed.
// 5.6.x exposes `dynamic.regTimeEvent`; 5.7+ moved it to `dynamic.Time.add`.
const lcTimeEventOptions = {
    priority : 100,
    cond() {
        return V.combat == 1 && V.stalk !== true;
    },
    action(data) {
        const minutes = Number(lcConfig().time);
        if (Number.isFinite(minutes) && minutes > 0) {
            data.passed = minutes * 60;
        }
    }
};
if (typeof maplebirch.dynamic.regTimeEvent === 'function') {
    maplebirch.dynamic.regTimeEvent('onBefore', 'longerCombat', lcTimeEventOptions);
} else if (maplebirch.dynamic.Time && typeof maplebirch.dynamic.Time.add === 'function') {
    maplebirch.dynamic.Time.add('onBefore', 'longerCombat', lcTimeEventOptions);
}
