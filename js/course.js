/* Course content for Lingua Missalis.
 *
 * Every Latin word form below occurs in the Institutio Generalis Missalis Romani (2002).
 * `node tools/validate.mjs` enforces this, checks that words are introduced before use,
 * and verifies every paragraph citation against the Latin text.
 *
 * Sentence kinds (shown to the learner):
 *   p:   N                 verbatim from the GIRM, paragraph N
 *   src: { p, la }         simplified: words removed from the GIRM sentence `la` in ¶p,
 *                          nothing reordered, no endings changed
 *   (neither)              built from GIRM words and forms (used sparingly, for contrast)
 * `en` is idiomatic English; for verbatim excerpts it follows the 2011 English translation
 * where the words line up. `alt` lists every other valid English translation, as patterns:
 * {a|b} means one of a or b, [x] means x is optional. Words in any accepted answer are never
 * offered as distractor tiles, so a valid answer can always be built and is never marked wrong.
 * Articles ("the", "a", "an") and "O" are always optional in English answers.
 * `fixed: true` means the Latin word order may not be rearranged (formulas, real excerpts).
 * `pattern` rows mark changing endings with [brackets]; they teach forms by example.
 */
window.COURSE = {
  LEX: {
    // ---- people
    'sacerdos': { en: 'the Priest', lemma: 'sacerdos' },
    'sacerdotem': { en: 'the Priest', lemma: 'sacerdos', role: 'object' },
    'sacerdoti': { en: 'to the Priest', lemma: 'sacerdos', role: 'to' },
    'sacerdote': { en: 'the Priest', lemma: 'sacerdos', role: 'with' },
    'diaconus': { en: 'the Deacon', lemma: 'diaconus' },
    'diacono': { en: 'the Deacon', lemma: 'diaconus', role: 'with' },
    'populus': { en: 'the people', lemma: 'populus' },
    'populum': { en: 'the people', lemma: 'populus', role: 'object' },
    'populo': { en: 'the people', lemma: 'populus', role: 'with / to' },
    'fideles': { en: 'the faithful', lemma: 'fidelis' },
    'fidelibus': { en: 'to the faithful', lemma: 'fidelis', role: 'to' },
    'omnes': { en: 'all', lemma: 'omnis' },
    'schola': { en: 'the choir', lemma: 'schola' },
    'lector': { en: 'the reader', lemma: 'lector' },
    'ministri': { en: 'the ministers', lemma: 'minister' },
    'ministro': { en: 'to the minister', lemma: 'minister', role: 'to' },
    'ministris': { en: 'the ministers', lemma: 'minister', role: 'with' },
    'concelebrantes': { en: 'the concelebrants', lemma: 'concelebrans' },
    'Episcopo': { en: 'the Bishop', lemma: 'episcopus', role: 'to' },
    'unicuique': { en: 'to each one', lemma: 'unusquisque' },
    // ---- the Lord
    'Dominus': { en: 'the Lord', lemma: 'dominus' },
    'Domini': { en: 'of the Lord', lemma: 'dominus' },
    'Domine': { en: 'O Lord', lemma: 'dominus', role: 'calling' },
    'Domino': { en: 'to the Lord', lemma: 'dominus', role: 'to' },
    'Christi': { en: 'of Christ', lemma: 'christus' },
    'Christe': { en: 'O Christ', lemma: 'christus', role: 'calling' },
    'Deo': { en: 'to God', lemma: 'deus' },
    'Dei': { en: 'of God', lemma: 'deus' },
    'nostro': { en: 'our', lemma: 'noster' },
    'Agnus': { en: 'Lamb', lemma: 'agnus' },
    // ---- dialogue words
    'vobiscum': { en: 'with you', lemma: 'vobiscum' },
    'cum': { en: 'with', lemma: 'cum' },
    'spiritu': { en: 'spirit', lemma: 'spiritus' },
    'tuo': { en: 'your', lemma: 'tuus' },
    'Oremus': { en: 'let us pray', lemma: 'oro' },
    'Amen': { en: 'Amen', lemma: 'amen' },
    'Verbum': { en: 'the word', lemma: 'verbum' },
    'verbi': { en: 'of the Word', lemma: 'verbum' },
    'gratias': { en: 'thanks', lemma: 'gratia' },
    'agamus': { en: 'let us give', lemma: 'ago' },
    'Laus': { en: 'praise', lemma: 'laus' },
    'tibi': { en: 'to you', lemma: 'tu' },
    'Gloria': { en: 'glory', lemma: 'gloria' },
    'et': { en: 'and', lemma: 'et' },
    'vel': { en: 'or', lemma: 'vel' },
    // ---- verbs: he / she / it
    'dicit': { en: 'says', lemma: 'dico' },
    'respondet': { en: 'replies', lemma: 'respondeo' },
    'acclamat': { en: 'acclaims', lemma: 'acclamo' },
    'cantat': { en: 'sings', lemma: 'canto' },
    'incensat': { en: 'incenses', lemma: 'incenso' },
    'veneratur': { en: 'venerates', lemma: 'veneror' },
    'osculatur': { en: 'kisses', lemma: 'osculor' },
    'salutat': { en: 'greets', lemma: 'saluto' },
    'invitat': { en: 'invites', lemma: 'invito' },
    'accipit': { en: 'takes / receives', lemma: 'accipio' },
    'frangit': { en: 'breaks', lemma: 'frango' },
    'deponit': { en: 'places', lemma: 'depono' },
    'profert': { en: 'pronounces', lemma: 'profero' },
    'incipit': { en: 'begins', lemma: 'incipio' },
    'ascendit': { en: 'goes up', lemma: 'ascendo' },
    'petit': { en: 'goes to', lemma: 'peto' },
    'defert': { en: 'carries', lemma: 'defero' },
    'aperit': { en: 'opens', lemma: 'aperio' },
    'accedit': { en: 'goes to', lemma: 'accedo' },
    'ingreditur': { en: 'enters', lemma: 'ingredior' },
    'dat': { en: 'gives', lemma: 'do' },
    'ostendit': { en: 'shows', lemma: 'ostendo' },
    'ministrat': { en: 'ministers to', lemma: 'ministro' },
    'est': { en: 'is', lemma: 'sum' },
    // ---- verbs: they
    'respondent': { en: 'reply', lemma: 'respondeo' },
    'sedent': { en: 'sit', lemma: 'sedeo' },
    'orant': { en: 'pray', lemma: 'oro' },
    'afferunt': { en: 'bring', lemma: 'affero' },
    'faciunt': { en: 'make / do', lemma: 'facio' },
    'proferunt': { en: 'pronounce', lemma: 'profero' },
    'accedunt': { en: 'come forward', lemma: 'accedo' },
    'procedunt': { en: 'proceed', lemma: 'procedo' },
    // ---- verbs: is done / are done
    'cantatur': { en: 'is sung', lemma: 'canto' },
    'recitatur': { en: 'is recited', lemma: 'recito' },
    'dicitur': { en: 'is said', lemma: 'dico' },
    'celebratur': { en: 'is celebrated', lemma: 'celebro' },
    'servatur': { en: 'is observed', lemma: 'servo' },
    'deponitur': { en: 'is placed', lemma: 'depono' },
    'ministratur': { en: 'is administered', lemma: 'ministro' },
    'afferuntur': { en: 'are brought', lemma: 'affero' },
    'sumuntur': { en: 'are taken', lemma: 'sumo' },
    // ---- things
    'altare': { en: 'the altar', lemma: 'altare' },
    'crucem': { en: 'the cross', lemma: 'crux', role: 'object' },
    'librum': { en: 'the book', lemma: 'liber', role: 'object' },
    'calicem': { en: 'the chalice', lemma: 'calix', role: 'object' },
    'calix': { en: 'the chalice', lemma: 'calix' },
    'patenam': { en: 'the paten', lemma: 'patena', role: 'object' },
    'hostiam': { en: 'the host', lemma: 'hostia', role: 'object' },
    'panem': { en: 'the bread', lemma: 'panis', role: 'object' },
    'eucharisticum': { en: 'Eucharistic', lemma: 'eucharisticus' },
    'dona': { en: 'the gifts', lemma: 'donum' },
    'salutant': { en: 'greet / reverence', lemma: 'saluto' },
    'Ecce': { en: 'behold', lemma: 'ecce' },
    'idem': { en: 'the same', lemma: 'idem' },
    'profundam': { en: 'profound', lemma: 'profundus' },
    'inclinationem': { en: 'bow', lemma: 'inclinatio', role: 'object' },
    'acclamationem': { en: 'the acclamation', lemma: 'acclamatio', role: 'object' },
    'Corpus': { en: 'the Body', lemma: 'corpus' },
    'Sanguis': { en: 'the Blood', lemma: 'sanguis' },
    'Sanguinem': { en: 'the Blood', lemma: 'sanguis', role: 'object' },
    'Sanguinis': { en: 'of the Blood', lemma: 'sanguis' },
    'hoc': { en: 'this', lemma: 'hic' },
    'hic': { en: 'this', lemma: 'hic' },
    'meum': { en: 'my', lemma: 'meus' },
    'mei': { en: 'my', lemma: 'meus' },
    'Liturgia': { en: 'the Liturgy', lemma: 'liturgia' },
    'eucharistica': { en: 'Eucharistic', lemma: 'eucharisticus' },
    'eucharisticam': { en: 'Eucharistic', lemma: 'eucharisticus' },
    'Prex': { en: 'the Prayer', lemma: 'prex' },
    'Precem': { en: 'the Prayer', lemma: 'prex', role: 'object' },
    'Evangeliarium': { en: 'the Book of the Gospels', lemma: 'evangeliarium' },
    'ad': { en: 'to', lemma: 'ad' },
    'in': { en: 'in / at', lemma: 'in' },
    'super': { en: 'on / over', lemma: 'super' },
    'post': { en: 'after', lemma: 'post' },
    'sedem': { en: 'the chair', lemma: 'sedes', role: 'object' },
    'ambonem': { en: 'the ambo', lemma: 'ambo', role: 'object' },
    'ambone': { en: 'the ambo', lemma: 'ambo', role: 'in / at' },
    'corporale': { en: 'the corporal', lemma: 'corporale' },
    'Communionem': { en: 'Communion', lemma: 'communio', role: 'object' },
    'homiliam': { en: 'the Homily', lemma: 'homilia', role: 'object' },
    'una': { en: 'together', lemma: 'una' },
    'Alleluia': { en: 'the Alleluia', lemma: 'alleluia' },
    'Missa': { en: 'Mass', lemma: 'missa' },
    'collecta': { en: 'the Collect', lemma: 'collecta' },
    'semper': { en: 'always', lemma: 'semper' },
    'unica': { en: 'only one', lemma: 'unicus' },
    'Sanctus': { en: 'the Sanctus', lemma: 'sanctus' },
    'spatium': { en: 'period', lemma: 'spatium' },
    'breve': { en: 'brief', lemma: 'brevis' },
    'silentii': { en: 'of silence', lemma: 'silentium' },
    'oblationes': { en: 'the offerings', lemma: 'oblatio' },
    'versus': { en: 'the verses', lemma: 'versus' },
    'e': { en: 'from', lemma: 'ex' },
    'lectionario': { en: 'the Lectionary', lemma: 'lectionarium' },
    'pacem': { en: 'peace', lemma: 'pax', role: 'object' },
    'Sacramentum': { en: 'the Sacrament', lemma: 'sacramentum' },
    // ---- real-excerpt vocabulary (unit 8)
    'ipsumque': { en: 'and it', lemma: 'ipse' },
    'osculo': { en: 'with a kiss', lemma: 'osculum' },
    'his': { en: 'these things', lemma: 'hic' },
    'peractis': { en: 'having been done', lemma: 'perago' },
    'conclusa': { en: 'having been concluded', lemma: 'concludo' },
    'silentio': { en: 'in silence', lemma: 'silentium' },
    'orantes': { en: 'praying', lemma: 'oro' },
    'deinde': { en: 'next / then', lemma: 'deinde' },
    'orandum': { en: 'praying', lemma: 'oro' },
    'omni': { en: 'every', lemma: 'omnis' },
    'tempore': { en: 'time', lemma: 'tempus' },
    'extra': { en: 'outside', lemma: 'extra' },
    'Quadragesimam': { en: 'Lent', lemma: 'quadragesima' },
    'opportune': { en: 'appropriately', lemma: 'opportune' },
    'purificat': { en: 'purifies', lemma: 'purifico' },
    'abacum': { en: 'the credence table', lemma: 'abacus', role: 'object' },
    'tunc': { en: 'then', lemma: 'tunc' },
  },

  // Lemmas that are verbs (used to decide which sentences are complete clauses).
  VERBS: ['dico', 'respondeo', 'acclamo', 'canto', 'incenso', 'veneror', 'osculor', 'saluto', 'invito',
    'accipio', 'frango', 'depono', 'profero', 'incipio', 'ascendo', 'peto', 'defero', 'aperio', 'ingredior',
    'do', 'ostendo', 'ministro', 'sum', 'sedeo', 'oro', 'affero', 'facio', 'accedo', 'procedo', 'recito',
    'celebro', 'servo', 'sumo', 'ago', 'perago', 'concludo', 'purifico'],

  UNITS: [
    {
      title: 'Who speaks',
      blurb: 'The Priest, the Deacon, the people',
      lessons: [
        {
          id: 'u1l1', title: 'Sacerdos dicit',
          new: ['sacerdos', 'dicit', 'populus', 'respondet', 'diaconus', 'et'],
          sentences: [
            { la: 'Sacerdos dicit.', en: 'The Priest says.', alt: ['The Priest {says|speaks}'], p: 124 },
            { la: 'Populus respondet.', en: 'The people reply.', alt: ['The people {reply|respond|answer}'], p: 124 },
            { la: 'Diaconus dicit.', en: 'The Deacon says.', alt: ['The Deacon {says|speaks}'], p: 185 },
            { la: 'Diaconus respondet.', en: 'The Deacon replies.', alt: ['The Deacon {replies|responds|answers}'], src: { p: 175, la: 'Diaconus signat se signo crucis et respondet' } },
            { la: 'Sacerdos et diaconus.', en: 'The Priest and the Deacon.', alt: ['The Deacon and [the] Priest'], p: 49 },
            { la: 'Sacerdos dicit et populus respondet.', en: 'The Priest says and the people reply.' },
          ],
        },
        {
          id: 'u1l2', alt: ['The Priest {says|speaks} and the people {reply|respond|answer}'], title: 'Populus acclamat',
          new: ['acclamat', 'cantat', 'vel', 'schola'],
          sentences: [
            { la: 'Populus acclamat.', en: 'The people acclaim.', alt: ['The people {acclaim|exclaim|cry out}'], p: 134 },
            { la: 'Sacerdos cantat vel dicit.', en: 'The Priest sings or says.', alt: ['The Priest {sings|chants} or {says|speaks}'], src: { p: 148, la: 'Precem eucharisticam incipiens, sacerdos, manus extendens, cantat vel dicit' } },
            { la: 'Schola cantat.', en: 'The choir sings.' },
            { la: 'Sacerdos vel diaconus.', en: 'The Priest or the Deacon.', alt: ['The Deacon or [the] Priest'], src: { p: 50, la: 'Salutatione populi facta, sacerdos, vel diaconus, vel minister laicus potest brevissimis verbis introducere fideles in Missam diei' } },
            { la: 'Et populus respondet.', en: 'And the people reply.', alt: ['And the people {reply|respond|answer}'], p: 148 },
          ],
        },
        {
          id: 'u1l3', title: 'Dominus vobiscum',
          new: ['Dominus', 'vobiscum', 'cum', 'spiritu', 'tuo', 'Oremus', 'Amen'],
          sentences: [
            { la: 'Dominus vobiscum.', en: 'The Lord be with you.', alt: ['The Lord {be|is} with you'], p: 134, fixed: true },
            { la: 'Et cum spiritu tuo.', en: 'And with your spirit.', p: 134, fixed: true },
            { la: 'Oremus.', en: 'Let us pray.', p: 127 },
            { la: 'Sacerdos dicit: Dominus vobiscum.', en: 'The Priest says: The Lord be with you.', alt: ['The Priest {says|speaks} The Lord {be|is} with you'], src: { p: 134, la: 'In ambone sacerdos aperit librum et, manibus iunctis, dicit: Dóminus vobíscum' }, fixed: true },
            { la: 'Populus respondet: Et cum spiritu tuo.', en: 'The people reply: And with your spirit.', alt: ['The people {reply|respond|answer} And with your spirit'], p: 154, fixed: true },
            { la: 'Populus respondet: Amen.', en: 'The people reply: Amen.', alt: ['The people {reply|respond|answer} Amen'], p: 124, fixed: true },
          ],
        },
        {
          id: 'u1l4', title: 'Verbum Domini',
          new: ['Verbum', 'Domini', 'Deo', 'gratias', 'Laus', 'tibi', 'Christe', 'Gloria', 'Domine'],
          pattern: [
            { rows: [['Domin[us] vobiscum.', 'The Lord be with you.'], ['Verbum Domin[i].', 'The word of the Lord.'], ['Gloria tibi, Domin[e].', 'Glory to you, O Lord.']] },
          ],
          sentences: [
            { la: 'Verbum Domini.', en: 'The word of the Lord.', alt: ['[The] word of the Lord', 'The Lord\'s word'], p: 128, fixed: true },
            { la: 'Deo gratias.', en: 'Thanks be to God.', alt: ['Thanks [be] to God', '[We] give thanks to God'], p: 128, fixed: true },
            { la: 'Laus tibi, Christe.', en: 'Praise to you, O Christ.', alt: ['Praise [be] to you [O] Christ'], p: 134, fixed: true },
            { la: 'Gloria tibi, Domine.', en: 'Glory to you, O Lord.', alt: ['Glory [be] to you [O] Lord'], p: 134, fixed: true },
            { la: 'Populus acclamat: Gloria tibi, Domine.', en: 'The people acclaim: Glory to you, O Lord.', alt: ['The people {acclaim|exclaim|cry out} Glory [be] to you [O] Lord'], src: { p: 134, la: 'Populus acclamat, dicens: Glória tibi, Dómine' }, fixed: true },
          ],
        },
      ],
    },
    {
      title: 'Doing something',
      blurb: 'The altar, the people, the chalice',
      lessons: [
        {
          id: 'u2l1', title: 'Altare incensat',
          new: ['altare', 'incensat', 'crucem', 'veneratur', 'osculatur', 'librum'],
          sentences: [
            { la: 'Sacerdos altare incensat.', en: 'The Priest incenses the altar.', src: { p: 49, la: 'et sacerdos, pro opportunitate, crucem et altare incensat' } },
            { la: 'Sacerdos crucem et altare incensat.', en: 'The Priest incenses the cross and the altar.', alt: ['The Priest incenses the altar and [the] cross'], src: { p: 49, la: 'et sacerdos, pro opportunitate, crucem et altare incensat' } },
            { la: 'Sacerdos librum osculatur.', en: 'The Priest kisses the book.', p: 134 },
            { la: 'Sacerdos altare veneratur.', en: 'The Priest venerates the altar.', alt: ['The Priest {venerates|reverences|honors} the altar'], src: { p: 272, la: 'Sacerdos altare de more osculo veneratur' } },
          ],
        },
        {
          id: 'u2l2', title: 'Populum salutat',
          new: ['populum', 'salutat', 'sacerdotem', 'invitat'],
          pattern: [
            { rows: [['Popul[us] respondet.', 'The people reply.'], ['Sacerdos popul[um] salutat.', 'The Priest greets the people.']] },
            { rows: [['Sacerdo[s] dicit.', 'The Priest says.'], ['Diaconus sacerdo[tem] incensat.', 'The Deacon incenses the Priest.']] },
          ],
          sentences: [
            { la: 'Sacerdos populum salutat.', en: 'The Priest greets the people.' },
            { la: 'Sacerdos salutat populum.', alt: ['The Priest {greets|salutes} the people'], en: 'The Priest greets the people.', alt: ['The Priest {greets|salutes} the people'], src: { p: 167, la: 'Deinde sacerdos, extendens manus, salutat populum' } },
            { la: 'Diaconus sacerdotem incensat.', en: 'The Deacon incenses the Priest.' },
            { la: 'Sacerdos populum invitat.', en: 'The Priest invites the people.', alt: ['The Priest {invites|calls upon|calls} the people'], src: { p: 54, la: 'Deinde sacerdos populum ad orandum invitat' } },
            { la: 'Populum salutat.', en: 'He greets the people.', alt: ['{He|She} {greets|salutes} the people'], src: { p: 175, la: 'Ibi populum salutat dicens, manibus iunctis: Dóminus vobíscum' } },
          ],
        },
        {
          id: 'u2l3', title: 'Hostiam accipit',
          new: ['hostiam', 'accipit', 'panem', 'eucharisticum', 'frangit', 'patenam', 'calicem', 'deponit'],
          sentences: [
            { la: 'Sacerdos hostiam accipit.', en: 'The Priest takes the host.', alt: ['The Priest {takes|receives|accepts} the host'], src: { p: 287, la: 'Sacerdos hostiam accipit, partem eius in calicem intingit' } },
            { la: 'Sacerdos panem eucharisticum frangit.', en: 'The Priest breaks the Eucharistic Bread.', alt: ['The Priest breaks the Eucharistic bread'], src: { p: 83, la: 'Sacerdos panem eucharisticum frangit, adiuvante, si casus fert, diacono vel concelebrante' } },
            { la: 'Sacerdos panem frangit.', en: 'The Priest breaks the bread.', src: { p: 83, la: 'Sacerdos panem eucharisticum frangit, adiuvante, si casus fert, diacono vel concelebrante' } },
            { la: 'Sacerdos frangit hostiam.', en: 'The Priest breaks the host.', src: { p: 267, la: 'sacerdos frangit hostiam super patenam' } },
            { la: 'Sacerdos patenam et calicem deponit.', en: 'The Priest places the paten and the chalice.', alt: ['The Priest {places|puts|sets|lays} [down] the {paten and [the] chalice|chalice and [the] paten} [down]'], src: { p: 151, la: 'Postea sacerdos patenam et calicem super corporale deponit' } },
          ],
        },
      ],
    },
    {
      title: 'More than one',
      blurb: 'All, the faithful, the ministers',
      lessons: [
        {
          id: 'u3l1', title: 'Omnes sedent',
          new: ['omnes', 'sedent', 'respondent', 'fideles', 'orant'],
          pattern: [
            { rows: [['Populus respond[et].', 'The people reply.'], ['Omnes respond[ent].', 'All reply.']] },
          ],
          sentences: [
            { la: 'Omnes sedent.', en: 'All sit.', alt: ['{All|Everyone|Everybody} {sit|sits}', 'All are seated', 'Everyone is seated', 'All sit down', 'Everyone sits down'], p: 128 },
            { la: 'Omnes respondent.', en: 'All reply.', alt: ['{All|Everyone|Everybody} {reply|replies|respond|responds|answer|answers}'], p: 167 },
            { la: 'Omnes respondent: Amen.', en: 'All reply: Amen.', alt: ['{All|Everyone|Everybody} {reply|replies|respond|responds|answer|answers} Amen'], p: 167, fixed: true },
            { la: 'Sacerdos et fideles orant.', en: 'The Priest and the faithful pray.', alt: ['The faithful and [the] Priest pray'], src: { p: 88, la: 'Distributione Communionis expleta, pro opportunitate, sacerdos et fideles per aliquod temporis spatium secreto orant' } },
            { la: 'Omnes orant.', en: 'All pray.', alt: ['{All|Everyone|Everybody} {pray|prays}'], src: { p: 127, la: 'Et omnes una cum sacerdote ad breve tempus silentes orant' } },
          ],
        },
        {
          id: 'u3l2', title: 'Dona afferunt',
          new: ['dona', 'afferunt', 'faciunt', 'idem', 'ministri', 'profundam', 'inclinationem', 'salutant'],
          pattern: [
            { rows: [['Sacerdos populum saluta[t].', 'The Priest greets the people.'], ['Sacerdos, diaconus et ministri altare saluta[nt].', 'The Priest, the Deacon, and the ministers reverence the altar.']] },
          ],
          sentences: [
            { la: 'Fideles dona afferunt.', en: 'The faithful bring up the gifts.', alt: ['The faithful bring [up|forward] the gifts', 'The faithful bring the gifts {up|forward}'], p: 44 },
            { la: 'Fideles idem faciunt.', en: 'The faithful do the same.', src: { p: 84, la: 'Fideles idem faciunt silentio orantes' } },
            { la: 'Sacerdos et ministri faciunt profundam inclinationem.', en: 'The Priest and ministers make a profound bow.', alt: ['The Priest and [the] ministers make a {profound|deep} bow', 'The Priest and [the] ministers bow {profoundly|deeply}'], src: { p: 122, la: 'Cum ad altare pervenerint, sacerdos et ministri faciunt profundam inclinationem' } },
            { la: 'Sacerdos, diaconus, et ministri altare salutant.', en: 'The Priest, the Deacon, and the ministers reverence the altar.', alt: ['The Priest [the] Deacon and [the] ministers {reverence|venerate|greet|salute} the altar'], src: { p: 49, la: 'Cum ad presbyterium pervenerint, sacerdos, diaconus, et ministri altare salutant profunda inclinatione' } },
          ],
        },
        {
          id: 'u3l3', title: 'Acclamationem proferunt',
          new: ['profert', 'acclamationem', 'lector', 'proferunt', 'concelebrantes'],
          pattern: [
            { rows: [['Populus acclamationem profer[t].', 'The people pronounce the acclamation.'], ['Omnes concelebrantes acclamationem profer[unt].', 'All the concelebrants pronounce the acclamation.']] },
          ],
          sentences: [
            { la: 'Populus acclamationem profert.', en: 'The people pronounce the acclamation.', alt: ['The people {pronounce|say|proclaim|make} the acclamation'], p: 151 },
            { la: 'Lector profert acclamationem.', en: 'The reader pronounces the acclamation.', alt: ['The reader {pronounces|says|proclaims|makes} the acclamation'], src: { p: 128, la: 'In fine lector profert acclamationem Verbum Dómini' } },
            { la: 'Lector profert acclamationem: Verbum Domini.', en: 'The reader pronounces the acclamation: The word of the Lord.', alt: ['The reader {pronounces|says|proclaims|makes} the acclamation [The] word of the Lord'], src: { p: 128, la: 'In fine lector profert acclamationem Verbum Dómini' }, fixed: true },
            { la: 'Omnes concelebrantes acclamationem proferunt.', en: 'All the concelebrants pronounce the acclamation.', alt: ['All [the|of the] concelebrants {pronounce|say|proclaim|make} the acclamation'], src: { p: 238, la: 'Omnes concelebrantes, una cum populo, acclamationem finalem proferunt' } },
            { la: 'Omnes respondent: Deo gratias.', en: 'All reply: Thanks be to God.', alt: ['{All|Everyone|Everybody} {reply|replies|respond|responds|answer|answers} Thanks [be] to God'], p: 168, fixed: true },
          ],
        },
      ],
    },
    {
      title: 'Of the Lord',
      blurb: 'Body and Blood, Liturgy of the Word',
      lessons: [
        {
          id: 'u4l1', title: 'Corpus Christi',
          new: ['hoc', 'est', 'Corpus', 'meum', 'Christi', 'Sanguis'],
          pattern: [
            { rows: [['Laus tibi, Christ[e].', 'Praise to you, O Christ.'], ['Corpus Christ[i].', 'The Body of Christ.']] },
          ],
          sentences: [
            { la: 'Hoc est Corpus meum.', en: 'This is my Body.', p: 72, fixed: true },
            { la: 'Corpus Christi.', en: 'The Body of Christ.', alt: ['Christ\'s Body'], p: 161 },
            { la: 'Sanguis Christi.', en: 'The Blood of Christ.', alt: ['Christ\'s Blood'], p: 287 },
            { la: 'Corpus et Sanguis Christi.', en: 'The Body and Blood of Christ.', alt: ['The Body and [the] Blood of Christ', 'Christ\'s Body and Blood'], p: 2 },
          ],
        },
        {
          id: 'u4l2', title: 'Calix Sanguinis',
          new: ['hic', 'calix', 'Sanguinis', 'mei', 'Sanguinem', 'Agnus', 'Dei', 'Ecce'],
          pattern: [
            { rows: [['Sangui[s] Christi.', 'The Blood of Christ.'], ['Hic est calix Sangui[nis] mei.', 'This is the chalice of my Blood.'], ['Diaconus Corpus et Sangui[nem] Domini accipit.', 'The Deacon receives the Body and Blood of the Lord.']] },
          ],
          sentences: [
            { la: 'Hic est calix Sanguinis mei.', en: 'This is the chalice of my Blood.', p: 72, fixed: true },
            { la: 'Diaconus Corpus et Sanguinem Domini accipit.', en: 'The Deacon receives the Body and Blood of the Lord.', alt: ['The Deacon {receives|takes|accepts} the Body and [the] Blood of the Lord'], src: { p: 244, la: 'Post eos diaconus a celebrante principali Corpus et Sanguinem Domini accipit' } },
            { la: 'Agnus Dei.', en: 'Lamb of God.', alt: ['[The] Lamb of God', 'God\'s Lamb'], p: 267, fixed: true },
            { la: 'Sacerdos dicit Ecce Agnus Dei.', en: 'The Priest says: Behold the Lamb of God.', alt: ['The Priest {says|speaks} {Behold|See|Look at} [the] Lamb of God'], src: { p: 43, la: 'quando sacerdos dicit Ecce Agnus Dei genuflexum manere' }, fixed: true },
            { la: 'Hic populus est populus Dei.', en: 'This people is the People of God.', alt: ['This people is [the] {People|people} of God', 'This people is God\'s people', 'These people are [the] people of God', 'These people are God\'s people'], src: { p: 5, la: 'Hic enim populus est populus Dei, Sanguine Christi acquisitus' } },
            { la: 'Verbum Dei.', en: 'The word of God.', alt: ['[The] word of God', 'God\'s word'], p: 31, fixed: true },
          ],
        },
        {
          id: 'u4l3', title: 'Liturgia verbi',
          new: ['Liturgia', 'verbi', 'eucharistica', 'Prex', 'incipit', 'Precem', 'eucharisticam'],
          pattern: [
            { rows: [['Verb[um] Domini.', 'The word of the Lord.'], ['Liturgia verb[i].', 'The Liturgy of the Word.']] },
            { rows: [['Pre[x] eucharistic[a].', 'The Eucharistic Prayer.'], ['Sacerdos incipit Pre[cem] eucharistic[am].', 'The Priest begins the Eucharistic Prayer.']] },
          ],
          sentences: [
            { la: 'Liturgia verbi.', en: 'The Liturgy of the Word.', p: 54, fixed: true },
            { la: 'Liturgia eucharistica.', en: 'The Liturgy of the Eucharist.', alt: ['The Eucharistic Liturgy'], p: 28, fixed: true },
            { la: 'Prex eucharistica.', en: 'The Eucharistic Prayer.', p: 78, fixed: true },
            { la: 'Sacerdos incipit Precem eucharisticam.', en: 'The Priest begins the Eucharistic Prayer.', alt: ['The Priest {begins|starts} the Eucharistic Prayer'], src: { p: 147, la: 'Tunc sacerdos incipit Precem eucharisticam' } },
          ],
        },
      ],
    },
    {
      title: 'Where and with whom',
      blurb: 'To the altar, at the ambo, with the Deacon',
      lessons: [
        {
          id: 'u5l1', title: 'Ad altare',
          new: ['ad', 'ascendit', 'sedem', 'petit', 'accedunt', 'Communionem', 'Evangeliarium', 'ambonem', 'defert'],
          sentences: [
            { la: 'Sacerdos ad altare ascendit.', en: 'The Priest goes up to the altar.', alt: ['The Priest {goes up|ascends|climbs} to the altar', 'The Priest ascends the altar'], src: { p: 123, la: 'Sacerdos ad altare ascendit ipsumque veneratur osculo' } },
            { la: 'Sacerdos sedem petit.', en: 'The Priest goes to the chair.', alt: ['The Priest {goes|proceeds|heads} to the chair', 'The Priest {seeks|approaches} the chair'], src: { p: 124, la: 'His peractis, sacerdos sedem petit' } },
            { la: 'Fideles ad Communionem accedunt.', en: 'The faithful come forward to receive Communion.', alt: ['The faithful {come forward|come|go|approach} to [receive] Communion', 'The faithful approach Communion'], src: { p: 44, la: 'fideles dona afferunt et ad Communionem accedunt' } },
            { la: 'Diaconus Evangeliarium ad ambonem defert.', en: 'The Deacon carries the Book of the Gospels to the ambo.', alt: ['The Deacon {carries|brings|takes} the {Book of the Gospels|Evangeliary|Gospel Book} to the ambo'], src: { p: 44, la: 'diaconus ante Evangelii proclamationem Evangeliarium seu Librum evangeliorum ad ambonem defert' } },
            { la: 'Fideles dona afferunt et ad Communionem accedunt.', en: 'The faithful bring up the gifts and come forward to receive Communion.', alt: ['The faithful bring [up|forward] the gifts and {come forward|come|go|approach} to [receive] Communion'], p: 44 },
          ],
        },
        {
          id: 'u5l2', title: 'In ambone',
          new: ['in', 'ambone', 'aperit', 'super', 'corporale', 'procedunt'],
          pattern: [
            { rows: [['Diaconus Evangeliarium ad ambon[em] defert.', 'The Deacon carries the Book of the Gospels to the ambo.'], ['In ambon[e] sacerdos aperit librum.', 'At the ambo, the Priest opens the book.']] },
          ],
          sentences: [
            { la: 'In ambone sacerdos aperit librum.', en: 'At the ambo, the Priest opens the book.', alt: ['{At|In} the ambo the Priest opens the book', 'The Priest opens the book {at|in} the ambo'], src: { p: 134, la: 'In ambone sacerdos aperit librum et, manibus iunctis, dicit' } },
            { la: 'Sacerdos patenam et calicem super corporale deponit.', en: 'The Priest places the paten and the chalice on the corporal.', alt: ['The Priest {places|puts|sets|lays} the {paten and [the] chalice|chalice and [the] paten} {on|upon|onto|over} the corporal'], src: { p: 151, la: 'Postea sacerdos patenam et calicem super corporale deponit' } },
            { la: 'Sacerdos et ministri ad altare procedunt.', en: 'The Priest and the ministers proceed to the altar.', alt: ['The Priest and [the] ministers {proceed|process|go|advance} to the altar'], src: { p: 120, la: 'sacerdos et ministri, sacris vestibus induti, ad altare procedunt' } },
          ],
        },
        {
          id: 'u5l3', title: 'Cum diacono',
          new: ['ingreditur', 'diacono', 'ministris', 'una', 'sacerdote', 'post', 'homiliam'],
          pattern: [
            { rows: [['Diacon[us] dicit.', 'The Deacon says.'], ['Ingreditur sacerdos cum diacon[o].', 'The Priest enters with the Deacon.']] },
            { rows: [['Sacerdo[s] dicit.', 'The Priest says.'], ['Omnes una cum sacerdot[e] orant.', 'All pray together with the Priest.']] },
          ],
          sentences: [
            { la: 'Ingreditur sacerdos cum diacono.', en: 'The Priest enters with the Deacon.', alt: ['The Priest {enters|comes in|goes in} with the Deacon', 'With the Deacon the Priest {enters|comes in}'], src: { p: 47, la: 'dum ingreditur sacerdos cum diacono et ministris' } },
            { la: 'Ingreditur sacerdos cum diacono et ministris.', en: 'The Priest enters with the Deacon and the ministers.', alt: ['The Priest {enters|comes in|goes in} with the Deacon and [the] ministers'], p: 47 },
            { la: 'Omnes una cum sacerdote orant.', en: 'All pray together with the Priest.', alt: ['{All|Everyone|Everybody} {pray|prays} [together] with the Priest', '{All|Everyone|Everybody} together with the Priest {pray|prays}'], src: { p: 127, la: 'Et omnes una cum sacerdote ad breve tempus silentes orant' } },
            { la: 'Post homiliam.', en: 'After the Homily.', p: 66, fixed: true },
          ],
        },
      ],
    },
    {
      title: 'It is sung',
      blurb: 'What is said, sung and done',
      lessons: [
        {
          id: 'u6l1', title: 'Alleluia cantatur',
          new: ['cantatur', 'Alleluia', 'dicitur', 'Missa', 'collecta', 'Sanctus', 'recitatur'],
          pattern: [
            { rows: [['Schola canta[t].', 'The choir sings.'], ['Alleluia canta[tur].', 'The Alleluia is sung.']] },
            { rows: [['Sacerdos dici[t].', 'The Priest says.'], ['In Missa dici[tur] collecta.', 'In the Mass the Collect is said.']] },
          ],
          sentences: [
            { la: 'Alleluia cantatur.', en: 'The Alleluia is sung.', alt: ['[The] Alleluia is sung'], src: { p: 62, la: 'Allelúia cantatur omni tempore extra Quadragesimam' } },
            { la: 'In Missa dicitur collecta.', en: 'In the Mass the Collect is said.', alt: ['{In|At} [the] Mass the Collect is said', 'The Collect is said {in|at} [the] Mass'], src: { p: 54, la: 'In Missa semper unica dicitur collecta' } },
            { la: 'Sanctus cantatur vel recitatur.', en: 'The Sanctus is sung or recited.', alt: ['[The] Sanctus is sung or {recited|said}'], src: { p: 216, la: 'Sanctus vero ab omnibus concelebrantibus una cum populo et schola cantatur vel recitatur' } },
            { la: 'Cantatur vel dicitur.', en: 'It is sung or said.', alt: ['It is sung or {said|recited}'], src: { p: 53, la: 'Cantatur autem vel dicitur diebus dominicis extra tempus Adventus et Quadragesimæ' } },
          ],
        },
        {
          id: 'u6l2', title: 'Missa celebratur',
          new: ['celebratur', 'populo', 'servatur', 'spatium', 'silentii', 'deponitur'],
          sentences: [
            { la: 'Missa celebratur cum populo.', en: 'Mass is celebrated with the people.', alt: ['[The] Mass is celebrated with the people'], src: { p: 354, la: 'si Missa celebratur cum populo' } },
            { la: 'Missa celebratur.', en: 'Mass is celebrated.', alt: ['[The] Mass is celebrated'], p: 315 },
            { la: 'Post homiliam spatium silentii servatur.', en: 'After the Homily a period of silence is observed.', alt: ['After the Homily a {period|time|space} of silence is {observed|kept}', 'A {period|time|space} of silence is {observed|kept} after the Homily'], src: { p: 66, la: 'Opportune post homiliam breve spatium silentii servatur' } },
            { la: 'Evangeliarium super altare deponitur.', en: 'The Book of the Gospels is placed on the altar.', alt: ['The {Book of the Gospels|Evangeliary|Gospel Book} is {placed|put|set|laid} {on|upon} the altar'], src: { p: 122, la: 'Evangeliarium laudabiliter super altare deponitur' } },
            { la: 'Spatium silentii servatur.', en: 'A period of silence is observed.', alt: ['A {period|time|space} of silence is {observed|kept}'], p: 66 },
          ],
        },
        {
          id: 'u6l3', title: 'Oblationes afferuntur',
          new: ['oblationes', 'afferuntur', 'versus', 'sumuntur', 'e', 'lectionario'],
          pattern: [
            { rows: [['Fideles dona afferu[nt].', 'The faithful bring up the gifts.'], ['Oblationes afferu[ntur].', 'The offerings are brought forward.']] },
            { rows: [['Alleluia canta[tur].', 'The Alleluia is sung.'], ['Versus sumu[ntur] e lectionario.', 'The verses are taken from the Lectionary.']] },
          ],
          sentences: [
            { la: 'Oblationes afferuntur.', en: 'The offerings are brought forward.', alt: ['The offerings are brought [forward|up]', 'The {oblations|gifts} are brought [forward|up]'], src: { p: 73, la: 'Oblationes deinde afferuntur' } },
            { la: 'Versus sumuntur e lectionario.', en: 'The verses are taken from the Lectionary.', alt: ['The verses are taken from the Lectionary'], src: { p: 62, la: 'Versus sumuntur e lectionario vel e Graduali' } },
            { la: 'Fideles dona afferunt.', en: 'The faithful bring up the gifts.', alt: ['The faithful bring [up|forward] the gifts', 'The faithful bring the gifts {up|forward}'], p: 44 },
            { la: 'Dona afferuntur.', en: 'The gifts are brought forward.', alt: ['The {gifts|offerings} are brought [forward|up]'], src: { p: 74, la: 'Processionem, qua dona afferuntur, cantus ad offertorium comitatur' } },
          ],
        },
      ],
    },
    {
      title: 'To and for',
      blurb: 'Giving and showing',
      lessons: [
        {
          id: 'u7l1', title: 'Pacem ministro',
          new: ['dat', 'pacem', 'ministro', 'fidelibus', 'Sacramentum', 'ministratur', 'unicuique', 'ostendit'],
          pattern: [
            { rows: [['Popul[us] respondet.', 'The people reply.'], ['Sacerdos popul[um] salutat.', 'The Priest greets the people.'], ['Missa celebratur cum popul[o].', 'Mass is celebrated with the people.']] },
            { rows: [['Fidele[s] orant.', 'The faithful pray.'], ['Fidel[ibus] Sacramentum ministratur.', 'The Sacrament is administered to the faithful.']] },
          ],
          sentences: [
            { la: 'Sacerdos dat pacem ministro.', en: 'The Priest gives the Sign of Peace to the minister.', alt: ['The Priest gives [the Sign of] peace to the minister', 'The Priest gives the minister [the Sign of] peace'], src: { p: 266, la: 'Pro opportunitate sacerdos dat pacem ministro' } },
            { la: 'Fidelibus Sacramentum ministratur.', en: 'The Sacrament is administered to the faithful.', alt: ['The Sacrament is {administered|given|distributed} to the faithful', 'To the faithful the Sacrament is {administered|given}'], src: { p: 86, la: 'dum fidelibus Sacramentum ministratur' } },
            { la: 'Sacerdos hostiam unicuique ostendit.', en: 'The Priest shows the host to each one.', alt: ['The Priest shows the host to each {one|person|communicant}', 'The Priest shows each {one|person|communicant} the host'], src: { p: 161, la: 'sacerdos hostiam parum elevatam unicuique ostendit dicens' } },
            { la: 'Sacerdos hostiam ostendit.', en: 'The Priest shows the host.', src: { p: 161, la: 'sacerdos hostiam parum elevatam unicuique ostendit dicens' } },
          ],
        },
        {
          id: 'u7l2', title: 'Gratias agamus',
          new: ['Episcopo', 'sacerdoti', 'ministrat', 'agamus', 'Domino', 'nostro'],
          sentences: [
            { la: 'Diaconus Episcopo ministrat.', en: 'The Deacon ministers to the Bishop.', alt: ['The Deacon {ministers to|serves|assists} the Bishop'], src: { p: 175, la: 'Quando diaconus Episcopo ministrat' } },
            { la: 'Gratias agamus Domino Deo nostro.', en: 'Let us give thanks to the Lord our God.', alt: ['Let us give thanks to [the] Lord our God', 'Let us thank the Lord our God'], p: 148, fixed: true },
            { la: 'Sacerdoti ministrat.', en: 'He ministers to the Priest.', alt: ['{He|She} {ministers to|serves|assists} the Priest'], src: { p: 175, la: 'Dum Allelúia vel alter cantus profertur, si adhibetur incensum, ad impositionem thuris sacerdoti ministrat' } },
            { la: 'Gratias agamus Domino Deo nostro, et populus respondet.', en: 'Let us give thanks to the Lord our God, and the people reply.', alt: ['Let us give thanks to [the] Lord our God and the people {reply|respond|answer}'], p: 148, fixed: true },
          ],
        },
      ],
    },
    {
      title: 'The GIRM itself',
      blurb: 'Full sentences from the Instruction',
      lessons: [
        {
          id: 'u8l1', title: 'His peractis',
          new: ['ipsumque', 'osculo', 'his', 'peractis', 'conclusa'],
          sentences: [
            { la: 'Sacerdos ad altare ascendit ipsumque veneratur osculo.', en: 'The Priest goes up to the altar and venerates it with a kiss.', alt: ['The Priest {goes up|ascends} to the altar and {venerates|reverences} it with a kiss', 'The Priest {goes up|ascends} to the altar and kisses it'], p: 123, fixed: true, real: true },
            { la: 'His peractis, sacerdos sedem petit.', en: 'Once all this has been done, the Priest goes to the chair.', alt: ['{Once all this has been done|When this has been done|When this is done|These things having been done|After this|With these things done} the Priest goes to the chair', 'The Priest goes to the chair {once all this has been done|after this}'], p: 124, fixed: true, real: true },
            { la: 'Collecta conclusa, omnes sedent.', en: 'After the Collect, all sit.', alt: ['{After the Collect|When the Collect is concluded|When the Collect has been concluded|The Collect having been concluded|With the Collect concluded} {all sit|everyone sits|all are seated}', '{All sit|Everyone sits} after the Collect'], p: 128, fixed: true, real: true },
            { la: 'Sacerdos altare osculo veneratur.', en: 'The Priest venerates the altar with a kiss.', alt: ['The Priest {venerates|reverences} the altar with a kiss', 'The Priest kisses the altar'], src: { p: 272, la: 'Sacerdos altare de more osculo veneratur' } },
          ],
        },
        {
          id: 'u8l2', title: 'Silentio orantes',
          new: ['silentio', 'orantes', 'deinde', 'orandum', 'omni', 'tempore', 'extra', 'Quadragesimam'],
          sentences: [
            { la: 'Fideles idem faciunt silentio orantes.', en: 'The faithful do the same, praying silently.', alt: ['The faithful do the same praying {silently|in silence}'], p: 84, fixed: true, real: true },
            { la: 'Deinde sacerdos populum ad orandum invitat.', en: 'Next the Priest calls upon the people to pray.', alt: ['{Next|Then} the Priest {calls upon|invites} the people to {pray|prayer}', 'The Priest then {calls upon|invites} the people to {pray|prayer}'], p: 54, fixed: true, real: true },
            { la: 'Alleluia cantatur omni tempore extra Quadragesimam.', en: 'The Alleluia is sung in every time of year other than Lent.', alt: ['The Alleluia is sung {in every time of year|at every time|at all times|in every season} {other than|outside|except during|except} Lent'], p: 62, fixed: true, real: true },
          ],
        },
        {
          id: 'u8l3', title: 'Semper unica',
          new: ['semper', 'unica', 'opportune', 'breve', 'purificat', 'abacum', 'tunc'],
          sentences: [
            { la: 'In Missa semper unica dicitur collecta.', en: 'In the Mass only one Collect is ever said.', alt: ['{In|At} [the] Mass only one Collect is {ever|always} said', '{In|At} [the] Mass there is always only one Collect', 'Only one Collect is ever said {in|at} [the] Mass'], p: 54, fixed: true, real: true },
            { la: 'Opportune post homiliam breve spatium silentii servatur.', en: 'It is appropriate for a brief period of silence to be observed after the Homily.', alt: ['It is appropriate for a {brief|short} {period|time} of silence to be observed after the Homily', 'After the Homily a {brief|short} {period|time} of silence is {appropriately|fittingly} observed', '{Appropriately|Fittingly} a {brief|short} {period|time} of silence is observed after the Homily'], p: 66, fixed: true, real: true },
            { la: 'Sacerdos calicem purificat ad abacum vel ad altare.', en: 'The Priest purifies the chalice at the credence table or at the altar.', alt: ['The Priest purifies the chalice at the altar or at the credence table', 'The Priest purifies the chalice at the credence table or [at] the altar'], p: 270, fixed: true, real: true },
            { la: 'Tunc sacerdos incipit Precem eucharisticam.', en: 'Then the Priest begins the Eucharistic Prayer.', alt: ['Then the Priest {begins|starts} the Eucharistic Prayer', 'The Priest then {begins|starts} the Eucharistic Prayer'], p: 147, fixed: true, real: true },
          ],
        },
      ],
    },
  ],
};
