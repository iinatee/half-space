/* ================= POSITION GRID =================
   The in-game position grid: GK, then five lanes on each of the D, DM/WB, M and AM lines, and three striker lanes.
   [x, y, position group]   x 0 = left touchline, y 0 = opposition goal line */
const GRID = {
 STCL:[.37,.25,'ST'], STC:[.5,.24,'ST'], STCR:[.63,.25,'ST'],
 AML:[.13,.38,'AMW'], AMCL:[.33,.40,'AMC'], AMC:[.5,.41,'AMC'], AMCR:[.67,.40,'AMC'], AMR:[.87,.38,'AMW'],
 ML:[.11,.53,'WM'], MCL:[.33,.54,'MC'], MC:[.5,.55,'MC'], MCR:[.67,.54,'MC'], MR:[.89,.53,'WM'],
 WBL:[.09,.65,'WB'], DML:[.33,.67,'DM'], DM:[.5,.68,'DM'], DMR:[.67,.67,'DM'], WBR:[.91,.65,'WB'],
 DL:[.12,.79,'FB'], DCL:[.33,.81,'DC'], DC:[.5,.82,'DC'], DCR:[.67,.81,'DC'], DR:[.88,.79,'FB'],
 GK:[.5,.93,'GK'],
};
const OUTFIELD = Object.keys(GRID).filter(c=>c!=='GK');
/* Names shown for each grid position */
const LABEL = {GK:'GK', DL:'LB', DCL:'LCB', DC:'CB', DCR:'RCB', DR:'RB', WBL:'LWB', DML:'LDM', DM:'DM', DMR:'RDM', WBR:'RWB',
  ML:'LM', MCL:'LCM', MC:'CM', MCR:'RCM', MR:'RM', AML:'LW', AMCL:'LAM', AMC:'AM', AMCR:'RAM', AMR:'RW', STCL:'LS', STC:'ST', STCR:'RS'};
const lab = c => LABEL[c];
const STRATA = [['DL','DCL','DC','DCR','DR'],['WBL','DML','DM','DMR','WBR'],['ML','MCL','MC','MCR','MR'],['AML','AMCL','AMC','AMCR','AMR'],['STCL','STC','STCR']];

/* Starting shapes. Names follow the game: a standard name where one is used in game, otherwise players counted line by line. */
const SHAPES = {
 '4-2-3-1 DM AM Wide':['GK','DL','DCL','DCR','DR','DML','DMR','AML','AMC','AMR','STC'],
 '4-3-3 DM Wide':['GK','DL','DCL','DCR','DR','DM','MCL','MCR','AML','AMR','STC'],
 '4-1-4-1':['GK','DL','DCL','DCR','DR','DM','ML','MCL','MCR','MR','STC'],
 '4-4-2':['GK','DL','DCL','DCR','DR','ML','MCL','MCR','MR','STCL','STCR'],
 '4-1-2-1-2':['GK','DL','DCL','DCR','DR','DM','MCL','MCR','AMC','STCL','STCR'],
 '3-2-2-2-1':['GK','DCL','DC','DCR','WBL','MCL','MCR','WBR','AMCL','AMCR','STC'],
 '3-3-2-2':['GK','DCL','DC','DCR','WBL','DM','WBR','MCL','MCR','STCL','STCR'],
 '5-3-2':['GK','DL','DCL','DC','DCR','DR','MCL','MC','MCR','STCL','STCR'],
 '5-4-1':['GK','DL','DCL','DC','DCR','DR','ML','MCL','MCR','MR','STC'],
};

/* ================= ROLE DATA =================
   Role names: FM27 role labels. Descriptions are plain-English summaries.
   d   = [drift toward the centre (negative = wider), push up the pitch (negative = drops deeper)]
   ty  = target height in the Progression view
   pat = when the movement is strongest: early/late (IP stages), press/drop (OOP stages), outlet, even
   cat = behaviour group, used for the disc colour */
function R(name, cat, desc, o){ return Object.assign({name, cat, desc, d:[0,0], pat:'even', zone:[.20,.15]}, o||{}); }

const IP = {
 gk:   R('Goalkeeper','bal','Keeps distribution simple and safe, usually to the nearest defender.',{base:1,zone:[.18,.06]}),
 bpgk: R('Ball-Playing Goalkeeper','create','Acts as an extra passer in build-up, stepping up to give the defenders a spare option.',{d:[0,.06],pat:'early',zone:[.24,.10]}),
 nngk: R('No-Nonsense Goalkeeper','hold','Plays it long and early. No risks taken playing out from the back.',{zone:[.16,.05]}),
 cb:   R('Centre-Back','bal','Circulates the ball safely and holds the base of the team.',{base:1,d:[0,.02],zone:[.20,.10]}),
 bpcb: R('Ball-Playing Centre-Back','create','Looks for passes that break the first line of pressure instead of the easy ball sideways.',{d:[0,.05],pat:'early',zone:[.22,.12]}),
 acb:  R('Advanced Centre-Back','run','Steps up into the midfield line with the ball to add a spare player in build-up.',{d:[0,.13],zone:[.20,.18]}),
 nncb: R('No-Nonsense Centre-Back','hold','Clears danger first. Leaves the passing to teammates.',{zone:[.18,.09]}),
 wcb:  R('Wide Centre-Back','bal','Moves wider and higher from the outside of a back three to support the flank.',{d:[-.07,.07],zone:[.18,.15]}),
 ocb:  R('Overlapping Centre-Back','run','Runs around the outside of the wide player from a back three, adding a body on the wing.',{d:[-.14,.22],pat:'late',zone:[.16,.30]}),
 fb:   R('Full-Back','bal','Offers width and support when there is space, without leaving the flank exposed.',{base:1,d:[-.01,.08],zone:[.14,.20]}),
 ifb:  R('Inside Full-Back','hold','Tucks in beside the centre-backs in possession, turning a back four into a back three.',{d:[.17,.03],pat:'early',zone:[.16,.11]}),
 iwb:  R('Inside Wing-Back','create','Moves inside into midfield as the attack develops, adding a central passing option.',{d:[.20,.13],pat:'late',zone:[.22,.18]}),
 pmwb: R('Playmaking Wing-Back','create','The creative outlet from wide areas. Asks for the ball and picks passes.',{d:[.05,.10],zone:[.20,.22]}),
 wb:   R('Wing-Back','run','Pushes up and wide to provide width from build-up through to the final third.',{base:1,d:[-.02,.14],pat:'late',zone:[.14,.28]}),
 awb:  R('Advanced Wing-Back','run','Plays almost as a winger in possession, high and wide on the flank.',{d:[-.03,.21],pat:'late',zone:[.14,.32]}),
 dm:   R('Defensive Midfielder','bal','Stays beneath the ball, keeps passes simple and links defence to midfield.',{base:1,d:[0,.02],zone:[.20,.12]}),
 dlp:  R('Deep-Lying Playmaker','create','Dictates play from deep, looking for forward passes into the next line.',{d:[0,.03],zone:[.24,.13]}),
 hb:   R('Half Back','hold','Drops between the centre-backs in build-up to form a temporary back three.',{ty:.76,centre:1,pat:'early',zone:[.20,.11]}),
 b2b:  R('Box-To-Box Midfielder','run','Pushes on from the base of midfield to support attacks and arrive in the box.',{d:[0,.19],pat:'late',zone:[.20,.34]}),
 b2bp: R('Box-To-Box Playmaker','create','Creates from deep and from advanced areas, travelling with the attack as it moves up.',{d:[0,.15],pat:'late',zone:[.24,.30]}),
 cm:   R('Central Midfielder','bal','An all-round midfielder linking the lines in both directions.',{base:1,d:[0,.05],zone:[.20,.18]}),
 mpm:  R('Midfield Playmaker','create','Gets on the ball in the middle third and creates for others.',{d:[0,.04],zone:[.30,.22]}),
 chm:  R('Channel Midfielder','run','Makes runs into the channel between full-back and centre-back.',{d:[-.08,.14],pat:'late',zone:[.18,.26]}),
 wcm:  R('Wide Central Midfielder','bal','Drifts out towards the flank to connect the full-back and wide attacker.',{d:[-.13,.04],zone:[.18,.18]}),
 ap:   R('Advanced Playmaker','create','Finds space between the lines and supplies the final pass.',{ty:.34,zone:[.24,.16]}),
 am:   R('Attacking Midfielder','bal','Operates between the lines, linking with the striker and arriving around the box.',{base:1,ty:.31,zone:[.20,.16]}),
 fr:   R('Free Role','create','Free to roam across the attacking third looking for space to create.',{ty:.33,zone:[.36,.22]}),
 ss:   R('Second Striker','run','Plays off the main striker and times runs beyond them into scoring areas.',{ty:.21,pat:'late',zone:[.18,.20]}),
 wm:   R('Wide Midfielder','bal','Holds the width from a deeper wide position, supplying passes and deliveries.',{base:1,d:[0,.05],zone:[.14,.20]}),
 w:    R('Winger','run','Hugs the touchline to stretch the pitch and deliver from wide.',{base:1,d:[-.03,.10],pat:'late',zone:[.13,.24]}),
 iw:   R('Inside Winger','create','Moves inside from the flank to combine through the middle.',{d:[.12,.06],zone:[.18,.20]}),
 pmw:  R('Playmaking Winger','create','Starts wide, then moves inside to become a chief creator.',{d:[.11,.05],zone:[.22,.20]}),
 wf:   R('Wide Forward','run','Makes direct runs from a wide lane into goalscoring positions.',{d:[.07,.11],pat:'late',zone:[.18,.22]}),
 if:   R('Inside Forward','run','Cuts in from the flank to attack the box and shoot.',{d:[.15,.09],pat:'late',zone:[.20,.22]}),
 cf:   R('Centre Forward','bal','Leads the line, links play and attacks the box.',{base:1,d:[0,.04],zone:[.22,.15]}),
 chf:  R('Channel Forward','run','Runs into the channels either side of the centre-backs to stretch the defence.',{d:[-.09,.04],pat:'late',zone:[.34,.15]}),
 dlf:  R('Deep-Lying Forward','create','Drops short to receive, hold the ball and bring runners into play.',{ty:.34,zone:[.22,.15]}),
 f9:   R('False Nine','create','Drops into midfield to create a spare central receiver and pull defenders out.',{ty:.41,zone:[.26,.18]}),
 poa:  R('Poacher','run','Stays on the last defender and focuses on finishing chances.',{ty:.16,pat:'late',zone:[.15,.10]}),
 tf:   R('Target Forward','hold','A physical focal point who wins direct balls and brings teammates in.',{d:[0,.01],zone:[.17,.12]}),
};

const OOP = {
 gk_o: R('Goalkeeper','bal','Protects the goal, balancing shot-stopping, crosses and space behind the line.',{base:1,zone:[.18,.06]}),
 lhgk: R('Line-Holding Goalkeeper','cover','Stays close to the goal line. Suits a deeper defensive block.',{d:[0,-.02],zone:[.16,.05]}),
 sk:   R('Sweeper Keeper','press','Starts higher and comes off the line to sweep up balls played in behind.',{d:[0,.05],pat:'press',zone:[.26,.12]}),
 cb_o: R('Centre-Back','bal','Holds the line, tracks forwards and defends the central lane.',{base:1,zone:[.20,.10]}),
 scb:  R('Stopping Centre-Back','press','Steps out of the line early to confront a forward before they can turn.',{d:[0,.06],pat:'press',zone:[.18,.15]}),
 ccb:  R('Covering Centre-Back','cover','Drops off to cover the space behind and sweep up balls over the top.',{d:[0,-.04],pat:'drop',zone:[.22,.12]}),
 wcb_o:R('Wide Centre-Back','bal','Defends the outside channel of a back three alongside the central defender.',{base:1,d:[-.03,0],zone:[.18,.11]}),
 cwcb: R('Covering Wide Centre-Back','cover','Takes a more cautious position to protect the channel behind teammates.',{d:[.02,-.04],pat:'drop',zone:[.18,.12]}),
 swcb: R('Stopping Wide Centre-Back','press','Steps out from the outside of a back three to engage a receiver.',{d:[-.04,.07],pat:'press',zone:[.18,.15]}),
 fb_o: R('Full-Back','bal','Defends the flank and stays connected to the back line.',{base:1,zone:[.14,.16]}),
 hfb:  R('Holding Full-Back','cover','Holds a narrower, deeper position next to the centre-backs instead of jumping out.',{d:[.04,-.02],pat:'drop',zone:[.13,.12]}),
 pfb:  R('Pressing Full-Back','press','Jumps out to press the opposing wide player higher up the pitch.',{d:[0,.09],pat:'press',zone:[.15,.22]}),
 wb_o: R('Wing-Back','bal','Covers the wide lane from the midfield line, balancing pressure and recovery.',{base:1,zone:[.14,.20]}),
 hwb:  R('Holding Wing-Back','cover','Drops into the back line when defending, forming a back five.',{d:[0,-.11],pat:'drop',zone:[.13,.16]}),
 pwb:  R('Pressing Wing-Back','press','Steps up aggressively to press the opposing full-back or winger.',{d:[0,.10],pat:'press',zone:[.15,.26]}),
 dm_o: R('Defensive Midfielder','bal','Screens the centre in front of the defence and reacts to threats entering it.',{base:1,zone:[.20,.12]}),
 ddm:  R('Dropping Defensive Midfielder','cover','Falls into the defensive line as the team is pushed back.',{d:[.05,-.11],pat:'drop',zone:[.18,.14]}),
 pdm:  R('Pressing Defensive Midfielder','press','Leaves the screen to press the opposing midfielder on the ball.',{d:[0,.09],pat:'press',zone:[.20,.20]}),
 sdm:  R('Screening Defensive Midfielder','cover','Holds a strict screen in front of the centre-backs, cutting passing lanes.',{d:[0,-.03],pat:'drop',zone:[.22,.10]}),
 wcdm: R('Wide Covering Defensive Midfielder','cover','Slides across to the flank to help the full-back when the ball goes wide.',{d:[-.12,-.02],pat:'drop',zone:[.30,.12]}),
 cm_o: R('Central Midfielder','bal','Stays compact in midfield, balancing pressure and passing-lane cover.',{base:1,zone:[.20,.15]}),
 pcm:  R('Pressing Central Midfielder','press','Steps up from midfield to press the receiver.',{d:[0,.09],pat:'press',zone:[.20,.20]}),
 scm:  R('Screening Central Midfielder','cover','Holds a central position to protect the defence rather than pressing.',{d:[0,-.04],pat:'drop',zone:[.20,.12]}),
 wccm: R('Wide Covering Central Midfielder','cover','Moves across from central midfield to help defend the flank.',{d:[-.11,-.03],pat:'drop',zone:[.28,.14]}),
 wm_o: R('Wide Midfielder','bal','Defends the wide midfield lane and moves with the team as play switches.',{base:1,zone:[.14,.18]}),
 twm:  R('Tracking Wide Midfielder','cover','Tracks the opposing wide threat deep enough to support the back line.',{d:[0,-.12],pat:'drop',zone:[.13,.24]}),
 wowm: R('Wide Outlet Wide Midfielder','outlet','Stays high and wide when defending, ready to launch a counter.',{d:[-.02,.12],pat:'outlet',zone:[.15,.20]}),
 am_o: R('Attacking Midfielder','bal','Blocks central access into the opposition’s deeper midfielders.',{base:1,zone:[.20,.14]}),
 tam:  R('Tracking Attacking Midfielder','cover','Recovers into midfield to help protect central routes.',{d:[0,-.11],pat:'drop',zone:[.20,.20]}),
 coam: R('Central Outlet Attacking Midfielder','outlet','Stays high and central to receive the first pass after a turnover.',{d:[0,.09],pat:'outlet',zone:[.18,.14]}),
 soam: R('Splitting Outlet Attacking Midfielder','outlet','Stays high and drifts into a channel to offer a counter-attacking route.',{d:[-.09,.08],pat:'outlet',zone:[.26,.14]}),
 w_o:  R('Winger','bal','Balances wide pressure with recovery to help defend the flank.',{base:1,zone:[.14,.18]}),
 tw:   R('Tracking Winger','cover','Runs back with the opposing full-back to protect the flank.',{d:[0,-.13],pat:'drop',zone:[.13,.28]}),
 iow:  R('Inside Outlet Winger','outlet','Stays high but narrow, ready to attack the space inside on the break.',{d:[.11,.08],pat:'outlet',zone:[.18,.18]}),
 wow:  R('Wide Outlet Winger','outlet','Stays high on the touchline to stretch the counter.',{d:[-.03,.10],pat:'outlet',zone:[.15,.20]}),
 cf_o: R('Centre Forward','bal','Leads the first line of pressure, directing the opponent’s build-up.',{base:1,zone:[.24,.13]}),
 tcf:  R('Tracking Centre Forward','cover','Drops into midfield to disrupt deep build-up and add a body to the block.',{d:[0,-.11],pat:'drop',zone:[.22,.18]}),
 cocf: R('Central Outlet Centre Forward','outlet','Stays high and central as a target for the first pass in transition.',{d:[0,.05],pat:'outlet',zone:[.18,.12]}),
 socf: R('Splitting Outlet Centre Forward','outlet','Stays high and threatens the channels when possession changes.',{d:[-.09,.04],pat:'outlet',zone:[.30,.12]}),
};

/* Which roles each position offers. WCB = outer centre-back of a back three. */
const IP_POOL = {
 GK:['gk','bpgk','nngk'], DC:['cb','bpcb','acb','nncb'], WCB:['cb','bpcb','acb','nncb','wcb','ocb'],
 FB:['fb','ifb','iwb','pmwb','wb'], WB:['wb','awb','iwb','pmwb'], DM:['dm','dlp','hb','b2b','b2bp'],
 MC:['cm','mpm','chm','wcm','ap','am'], WM:['wm','w','iw','pmw'], AMC:['am','ap','fr','ss','chm'],
 AMW:['w','iw','pmw','wf','if'], ST:['cf','chf','dlf','f9','poa','tf'],
};
const OOP_POOL = {
 GK:['gk_o','lhgk','sk'], DC:['cb_o','scb','ccb'], WCB:['wcb_o','cwcb','swcb','cb_o','scb','ccb'],
 FB:['fb_o','hfb','pfb'], WB:['wb_o','hwb','pwb'], DM:['dm_o','ddm','pdm','sdm','wcdm'],
 MC:['cm_o','pcm','scm','wccm'], WM:['wm_o','twm','wowm'], AMC:['am_o','tam','coam','soam'],
 AMW:['w_o','tw','iow','wow'], ST:['cf_o','tcf','cocf','socf'],
};
const IP_DEF  = {GK:'gk',DC:'cb',WCB:'cb',FB:'fb',WB:'wb',DM:'dm',MC:'cm',WM:'wm',AMC:'am',AMW:'w',ST:'cf'};
const OOP_DEF = {GK:'gk_o',DC:'cb_o',WCB:'wcb_o',FB:'fb_o',WB:'wb_o',DM:'dm_o',MC:'cm_o',WM:'wm_o',AMC:'am_o',AMW:'w_o',ST:'cf_o'};
const GROUP_NAME = {GK:'Goalkeeper',DC:'Centre-back',WCB:'Wide centre-back',FB:'Full-back',WB:'Wing-back',DM:'Defensive midfield',MC:'Central midfield',WM:'Wide midfield',AMC:'Attacking midfield',AMW:'Wide attack',ST:'Striker'};
const BOX_GROUPS = ['MC','WM','AMC','AMW','ST'];

const CATS = {
 ip:  {bal:['Balanced','--c-bal'], create:['Creator','--c-create'], run:['Runner','--c-run'], hold:['Holds position','--c-hold']},
 oop: {bal:['Balanced','--c-bal'], press:['Steps up / presses','--c-press'], cover:['Covers / drops','--c-cover'], outlet:['Counter outlet','--c-outlet']},
};

/* ================= TEAM INSTRUCTIONS =================
   Labels as they appear in FM27 tactic exports. n = neutral index. cat = pick-one list rather than a scale. */
/* Team instructions, named and ordered as in FM27. Option values run low to high (or Balanced first for the
   choice lists) so the board's logic can compare them; 'show' gives FM27's display order where it differs. */
const INS = {
 ip:[
  {sec:'Overview'},
  {k:'dir',   name:'Passing Directness', o:['Much Shorter','Shorter','Standard','More Direct','Much More Direct'], n:2},
  {k:'tempo', name:'Tempo', o:['Much Lower','Lower','Standard','Higher','Much Higher'], n:2},
  {k:'width', name:'Attacking Width', o:['Much Narrower','Narrower','Standard','Wider','Much Wider'], n:2},
  {k:'atr',   name:'Attacking Transition', o:['Counter-Attack','Standard','Hold Shape'], n:1, show:[2,1,0]},
  {k:'cf',    name:'Creative Freedom', o:['More Disciplined','Balanced','More Expressive'], n:1},
  {k:'tw',    name:'Time Wasting', o:['Less Often','Standard','More Often'], n:1},
  {k:'sp',    name:'Play for Set Pieces', o:['Keep Ball in Play','Play For Set Pieces'], n:0, cat:1},
  {sec:'Final Third'},
  {k:'pat',   name:'Patience', o:['Hit Early Crosses','Standard','Work Ball Into Box'], n:1},
  {k:'sfd',   name:'Shots From Distance', o:['Discourage','Balanced','Encourage'], n:1},
  {k:'cross', name:'Crossing Style', o:['Balanced','Low Crosses','Floated','Whipped'], n:0, cat:1, show:[0,2,3,1]},
  {sec:'Progression'},
  {k:'drib',  name:'Dribbling', o:['Discourage','Balanced','Encourage'], n:1},
  {k:'ovl',   name:'Overlap', o:['Balanced','Left','Right','Overlap Both Flanks'], n:0, cat:1},
  {k:'unl',   name:'Underlap', o:['Balanced','Left','Right','Underlap Both Flanks'], n:0, cat:1},
  {k:'prog',  name:'Progress Through', o:['Balanced','Left','Middle','Right','Both Flanks'], n:0, cat:1, show:[0,2,1,3,4]},
  {k:'recep', name:'Pass Reception', o:['Pass to Feet','Balanced','Pass Into Space'], n:1},
  {sec:'Build-Up'},
  {k:'bus',   name:'Build-Up Strategy', o:['Play Through Press','Balanced','Bypass Press'], n:1},
  {k:'gkick', name:'Goal Kicks', o:['Short','Mixed','Long'], n:1},
  {k:'gks',   name:'GK Distribution (Speed)', o:['Slow Pace Down','Balanced','Distribute Quickly'], n:1},
  {k:'gkt',   name:'Goalkeeper Distribution', o:['Balanced','Centre-Backs','Full-Backs','Flanks','Playmaker','Target Forward','Over Opposition Defence'], n:0, cat:1},
 ],
 oop:[
  {sec:'Overview'},
  {k:'loe',   name:'Line of Engagement', o:['High Press','Mid Block','Low Block'], n:1, show:[2,1,0]},
  {k:'line',  name:'Defensive Line', o:['Much Lower','Lower','Standard','Higher','Much Higher'], n:2},
  {k:'dlb',   name:'Defensive Line Behaviour', o:['Drop Off More','Balanced','Step Up More'], n:1, show:[2,1,0]},
  {k:'trig',  name:'Trigger Press', o:['Much Less Often','Less Often','Standard','More Often','Much More Often'], n:2},
  {k:'dtr',   name:'Defensive Transition', o:['Counter-Press','Standard','Regroup'], n:1, show:[2,1,0]},
  {k:'tack',  name:'Tackling', o:['Stay On Feet','Standard','Get Stuck In'], n:1},
  {sec:'Pressing and Crosses'},
  {k:'sgk',   name:'Short Goalkeeper Distribution', o:['No','Yes'], n:0, cat:1},
  {k:'trap',  name:'Pressing Trap', o:['Trap Inside','Balanced','Trap Outside'], n:1},
  {k:'xeng',  name:'Cross Engagement', o:['Invite Crosses','Balanced','Stop Crosses'], n:1, show:[2,1,0]},
 ],
};
const MENT = {k:'ment', name:'Mentality', o:['Very Defensive','Defensive','Cautious','Balanced','Positive','Attacking','Very Attacking'], n:3};
const ALL_INS = [MENT, ...INS.ip, ...INS.oop].filter(d=>d.k);
const INS_BY = Object.fromEntries(ALL_INS.map(d=>[d.k,d]));
const NEUTRAL = Object.fromEntries(ALL_INS.map(d=>[d.k,d.n]));

const TWEAKS = [
 {k:'urgency', name:'More urgency'}, {k:'longer', name:'Go longer'}, {k:'exploit', name:'Exploit width'},
 {k:'reduce', name:'Reduce the press'}, {k:'swap', name:'Wingers swap sides'}, {k:'gkup', name:'Goalkeeper joins attack'},
];

const RUNS = ['', 'late', 'line'];
const RUN_NAME = {'':'Not set', late:'Arrive late in the box', line:'Attack the defensive line'};
const TARGETS = ['', 'near', 'central', 'far'];
const TARGET_NAME = {'':'Not set', near:'Near post', central:'Central', far:'Far post'};

const IP_STAGES = ['Build-Up','Progression','Final Third'];
const OOP_STAGES = ['High Press','Mid Block','Low Block'];

/* Example setups, keyed by position code. */
const PRESETS = {
 'High Press':{
  ipShape:'4-2-3-1 DM AM Wide', ip:{GK:'bpgk',DL:'wb',DCL:'cb',DCR:'bpcb',DR:'ifb',DML:'dm',DMR:'dlp',AML:'if',AMC:'ap',AMR:'w',STC:'cf'},
  oopShape:'4-3-3 DM Wide', oop:{GK:'sk',DL:'fb_o',DCL:'cb_o',DCR:'cb_o',DR:'pfb',DM:'dm_o',MCL:'pcm',MCR:'pcm',AML:'w_o',AMR:'w_o',STC:'cf_o'},
  runs:{AML:['line','far'], AMC:['late','central'], STC:['line','near']},
  ins:{ment:4,tempo:3,recep:2,atr:0,bus:0,loe:0,line:4,trig:4,dtr:0,sgk:1}},
 'Possession':{
  ipShape:'4-3-3 DM Wide', ip:{GK:'bpgk',DL:'iwb',DCL:'bpcb',DCR:'cb',DR:'ifb',DM:'dlp',MCL:'mpm',MCR:'chm',AML:'w',AMR:'iw',STC:'f9'},
  oopShape:'4-1-4-1', oop:{GK:'sk',DL:'fb_o',DCL:'cb_o',DCR:'cb_o',DR:'fb_o',DM:'sdm',ML:'wm_o',MCL:'pcm',MCR:'cm_o',MR:'wm_o',STC:'cf_o'},
  runs:{MCR:['late','far'], AML:['line','far']},
  ins:{ment:4,width:3,dir:1,tempo:1,recep:0,atr:2,bus:0,pat:2,loe:1,line:3,trig:3,dtr:0}},
 'Low Block Counter':{
  ipShape:'4-2-3-1 DM AM Wide', ip:{GK:'gk',DL:'fb',DCL:'cb',DCR:'cb',DR:'fb',DML:'dm',DMR:'b2b',AML:'wf',AMC:'ss',AMR:'w',STC:'chf'},
  oopShape:'4-1-4-1', oop:{GK:'gk_o',DL:'hfb',DCL:'ccb',DCR:'cb_o',DR:'fb_o',DM:'sdm',ML:'twm',MCL:'scm',MCR:'cm_o',MR:'wowm',STC:'cocf'},
  runs:{AML:['line','far'], AMC:['late','central'], STC:['line','near']},
  ins:{ment:2,dir:3,tempo:3,recep:2,atr:0,bus:2,loe:2,line:1,trig:1,dtr:2,xeng:2}},
 'Back Three':{
  ipShape:'3-2-2-2-1', ip:{GK:'bpgk',DCL:'wcb',DC:'cb',DCR:'bpcb',WBL:'wb',MCL:'cm',MCR:'mpm',WBR:'awb',AMCL:'am',AMCR:'fr',STC:'cf'},
  oopShape:'5-4-1', oop:{GK:'gk_o',DL:'fb_o',DCL:'cwcb',DC:'cb_o',DCR:'swcb',DR:'fb_o',ML:'wm_o',MCL:'cm_o',MCR:'scm',MR:'wm_o',STC:'cf_o'},
  runs:{AMCL:['late','near'], STC:['line','central']},
  ins:{ment:3,width:3,loe:1}},
};
const DEFAULT_PRESET = 'High Press';

/* ================= PLAYER INSTRUCTIONS =================
   Labels as they appear in FM27. mv = changes where the player stands on the board. lane = changes which passes he looks for. */
const PI = {
 ip:[
  {k:'fwd', name:'Forward Runs', o:['Make Fewer Runs','Standard','Make More Runs'], n:1, mv:1},
  {k:'awd', name:'Attacking Width', o:['Standard','Sit Narrower','Stay Wider','Move Into Channels'], n:0, mv:1},
  {k:'fom', name:'Freedom Of Movement', o:['Standard','Roam From Position'], n:0, mv:1},
  {k:'drf', name:'Dribbling Frequency', o:['Dribble Less','Standard','Dribble More'], n:1},
  {k:'drd', name:'Dribbling Direction', o:['Standard','Cut Inside With Ball','Run Wide With Ball'], n:0},
  {k:'prk', name:'Passing Risk', o:['Take Fewer Risks','Standard','Take More Risks'], n:1, lane:1},
  {k:'pst', name:'Passing Strategy', o:['Shorter','Standard','More Direct'], n:1, lane:1},
  {k:'sho', name:'Shooting', o:['Shoot Less Often','Standard','Shoot More Often'], n:1},
  {k:'crf', name:'Cross From', o:['Standard','Byline','Cross From Deep'], n:0, mv:1},
  {k:'crs', name:'Crossing Strategy', o:['Standard','Far Post','Target Forward'], n:0},
  {k:'hub', name:'Hold Up Ball', o:['No','Yes'], n:0},
 ],
 oop:[
  {k:'tpr', name:'Trigger Press', o:['Less Often','Standard','More Often'], n:1, mv:1},
  {k:'tkl', name:'Tackling', o:['Ease Off Tackles','Standard','Tackle Harder'], n:1},
  {k:'mrk', name:'Marking', o:['Standard','Mark Tighter'], n:0, mv:1},
  {k:'mtg', name:'Marking Target', o:['Standard','Mark Position','Mark Specific'], n:0, mv:1},
 ],
};
const PI_ALL = [...PI.ip, ...PI.oop];
const PI_BY = Object.fromEntries(PI_ALL.map(d=>[d.k,d]));
function piv(p, k){ const v = p.pi && p.pi[k]; return Number.isInteger(v) ? v : PI_BY[k].n; }
const piCount = p => PI_ALL.filter(d=>piv(p,d.k)!==d.n).length;

/* ================= ROLE FIT =================
   SI doesn't publish which attributes each FM27 role relies on, so these lists are an estimate based on what each
   role does. Attributes before the bar count three times, the rest once. Wide roles also count the foot that suits
   the role (the outside foot for crossing roles, the inside foot for roles that cut in). */
const FIT = {
 gk:'hn rf oo ae cm ca|kc th cp cc pt dc', bpgk:'hn rf ps kc ft cp|th vs dc oo tc', nngk:'hn rf ae ca kc|cm oo cc pt jm',
 cb:'hd mr tk pt ps|cp jm st an dc', bpcb:'ps cp vs tc|hd mr tk pt ft dc', acb:'ps dr ft cp tc|dc vs an mr tk',
 nncb:'hd mr tk pt st jm|br ag an', wcb:'tk mr pt ps cr|dr pc sm wr', ocb:'cr dr sm wr pc|tk mr pt ac ft',
 fb:'tk mr pt cr ps|sm wr ac pc tm an', ifb:'tk mr pt ps cp|ft dc an hd st', iwb:'ps ft dc tc vs|tk cp tm wr sm',
 pmwb:'ps vs tc ft dc|cr cp tm dr', wb:'cr sm wr pc ac dr|tk mr pt tm ft', awb:'cr dr sm wr pc ac|tc ft fl mv',
 dm:'tk pt an tm dc|ps mr cc wr st', dlp:'ps vs tc ft cp dc|an tm pt', hb:'pt tk mr an cp|ps dc tm hd',
 b2b:'sm wr ps tk mv|dr ft fn tm st', b2bp:'ps vs dc ft sm|tc wr mv dr', cm:'ps ft tm dc wr|tk vs sm an',
 mpm:'ps vs tc ft dc cp|fl tm mv', chm:'mv ac pc ft dr|fn ps an sm', wcm:'ps cr ft sm wr|dc tm dr',
 ap:'ps vs tc ft dc fl|cp mv dr', am:'ps ft tc mv dc|fn vs ls fl', fr:'ps vs tc fl ft dr|dc mv cp',
 ss:'fn mv ac ft cp|an dr pc', wm:'cr ps sm wr|tm dc tc ft', w:'cr dr pc ac tc|ft fl mv sm',
 iw:'dr ps tc ft vs|fl mv ac', pmw:'ps vs tc dr ft dc|fl cp', wf:'dr fn mv ac pc|ft tc cp',
 if:'fn dr ft tc mv ac|cp pc ls', cf:'fn ft hd mv cp|dr tc ps an st', chf:'mv pc ac fn wr|dr sm ft',
 dlf:'ft ps tc cp dc|fn st vs tm', f9:'ft ps tc vs dc fl|dr fn mv cp', poa:'fn mv an cp|ft ac hd pc',
 tf:'hd st jm fn|ft br cp bl',
 gk_o:'hn rf oo ae ca cm|pt cc ro', lhgk:'hn rf pt cc|oo ae', sk:'rf oo ro ac cm ca|hn pc an dc',
 cb_o:'mr tk hd pt jm st|an cc br cp', scb:'tk mr ag br an|st hd ac', ccb:'pt an cc pc ac|mr tk hd',
 wcb_o:'mr tk pt hd|an pc ac st', cwcb:'pt an mr cc|pc tk ac', swcb:'tk mr ag an|ac pc br wr',
 fb_o:'mr tk pt an|cc pc ac wr', hfb:'pt mr tk cc|an hd st', pfb:'tk ag wr sm ac|pc an tm',
 wb_o:'tk mr pt wr sm|ac pc an', hwb:'pt mr tk cc|an hd wr', pwb:'tk wr sm ag ac|pc an tm',
 dm_o:'tk pt an tm|wr cc mr dc st', ddm:'pt mr tk hd an|cc st jm', pdm:'tk wr ag sm an|ac tm st',
 sdm:'pt an tk cc dc|tm mr', wcdm:'tk pt wr sm an|ac pc tm', cm_o:'tk pt wr tm an|sm dc',
 pcm:'tk wr ag sm an|ac tm', scm:'pt an tk cc|tm dc', wccm:'wr sm tk pt|ac an tm',
 wm_o:'wr sm tm tk|pt an ac', twm:'wr sm tk pt mr|tm an ac', wowm:'ac pc mv dr|ft fl wr',
 am_o:'wr tm an pt|tk ag sm', tam:'wr sm tk tm pt|an', coam:'mv ft ac pc|an cp dr', soam:'mv pc ac dr|ft an',
 w_o:'wr sm tm tk|ac pc an', tw:'wr sm tk tm pt|mr ac', iow:'ac pc mv dr|ft fl an', wow:'pc ac mv dr|ft fl',
 cf_o:'wr ag sm an tm|ac pc', tcf:'wr sm tm tk|an ag', cocf:'mv ft st cp|hd an pc', socf:'pc ac mv|ft fn an dr',
};
const FIT_SPLIT = Object.fromEntries(Object.entries(FIT).map(([k,s])=>[k, s.split('|').map(x=>x.trim().split(/\s+/))]));
const ATT_NAME = {cs:'Corners',cr:'Crossing',dr:'Dribbling',fn:'Finishing',ft:'First Touch',fk:'Free Kick Taking',hd:'Heading',ls:'Long Shots',
 lt:'Long Throws',mr:'Marking',ps:'Passing',pn:'Penalty Taking',tk:'Tackling',tc:'Technique',ag:'Aggression',an:'Anticipation',br:'Bravery',
 cp:'Composure',cc:'Concentration',dc:'Decisions',de:'Determination',fl:'Flair',ld:'Leadership',mv:'Off The Ball',pt:'Positioning',
 tm:'Teamwork',vs:'Vision',wr:'Work Rate',ac:'Acceleration',al:'Agility',bl:'Balance',jm:'Jumping Reach',nf:'Natural Fitness',pc:'Pace',
 sm:'Stamina',st:'Strength',ae:'Aerial Reach',ca:'Command Of Area',cm:'Communication',ec:'Eccentricity',hn:'Handling',kc:'Kicking',
 oo:'One On Ones',rf:'Reflexes',ro:'Rushing Out',tp:'Punching',th:'Throwing',lf:'Left Foot',ri:'Right Foot'};

/* ================= HELPERS ================= */
const $ = s => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const W = 680, H = 1050, M = 34;
const MX = 68, MY = 105;                     // pitch size in metres
const px = x => M + x*(W-2*M);
const py = y => M + y*(H-2*M);
const clamp = (v,a,b) => Math.min(b, Math.max(a,v));
const lerp = (a,b,f) => a + (b-a)*f;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const metres = (a,b) => Math.hypot((a.x-b.x)*MX, (a.y-b.y)*MY);
const f1 = v => (Math.round(v*10)/10).toFixed(1);

let S = null;

const ipCodes  = () => S.players.map(p=>p.ip_at);
const oopCodes = () => S.players.map(p=>p.oop_at);
function groupOf(codes, code){
  const g = GRID[code][2];
  if(g==='DC' && code!=='DC' && ['DCL','DC','DCR'].every(c=>codes.includes(c))) return 'WCB';
  return g;
}
function shapeName(codes){
  const set = [...codes].sort().join();
  for(const [n,c] of Object.entries(SHAPES)) if([...c].sort().join()===set) return n;
  const counts = STRATA.map(row=>row.filter(c=>codes.includes(c)).length);
  const parts = [counts[0]];
  for(let k=1;k<4;k++) if(counts[k]) parts.push(counts[k]);
  parts.push(counts[4]);
  return parts.join('-');
}
/* Pair players with new positions so left stays left and deep stays deep */
function matchCodes(fromXY, toCodes, gkIndex){
  const n = fromXY.length;
  const cost = (i,j) => Math.hypot(fromXY[i][0]-GRID[toCodes[j]][0], fromXY[i][1]-GRID[toCodes[j]][1]) + (((i===gkIndex)!==(toCodes[j]==='GK')) ? 10 : 0);
  const pairs = [];
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) pairs.push([cost(i,j),i,j]);
  pairs.sort((a,b)=>a[0]-b[0]);
  const a = Array(n).fill(-1), used = Array(n).fill(false);
  for(const [,i,j] of pairs) if(a[i]<0 && !used[j]){ a[i]=j; used[j]=true; }
  let better = true;
  while(better){
    better = false;
    for(let i=0;i<n;i++) for(let k=i+1;k<n;k++){
      if(cost(i,a[k])+cost(k,a[i]) < cost(i,a[i])+cost(k,a[k]) - 1e-9){ [a[i],a[k]]=[a[k],a[i]]; better = true; }
    }
  }
  return a.map(j=>toCodes[j]);
}
const gkIndex = () => S.players.findIndex(p=>p.ip_at==='GK');
function effIns(){
  const e = Object.assign({}, S.ins), t = S.tweaks;
  if(t.urgency) e.tempo = Math.min(4, e.tempo+1);
  if(t.longer)  e.dir   = Math.min(4, e.dir+2);
  if(t.exploit) e.width = Math.min(4, e.width+2);
  if(t.reduce)  e.trig  = Math.max(0, e.trig-2);
  return e;
}
function spot(code){
  let [x,y] = GRID[code];
  if(S.tweaks.swap && ['ML','MR','AML','AMR'].includes(code)) x = 1-x;
  return [x,y];
}
const lineOf = y => y>=.72 ? 0 : y>=.45 ? 1 : 2;   // 0 back, 1 middle, 2 front

/* attribute and position keys, in the order the squad data stores them */
const POS_KEYS = ['goa','dls','dce','drs','dmc','wbl','wbr','mls','mce','mrs','aml','amc','amr','ace'];
const ATT_KEYS = ['cs','cr','dr','fn','ft','fk','hd','ls','lt','mr','ps','pn','tk','tc',
  'ag','an','br','cp','cc','dc','de','fl','ld','mv','pt','tm','vs','wr',
  'ac','al','bl','jm','nf','pc','sm','st',
  'ae','ca','cm','ec','hn','kc','oo','rf','ro','tp','th','lf','ri'];
function clampN(v,a,b){ return Math.min(b, Math.max(a, v)); }

/* ================= SQUAD ================= */
const SQUAD_KEY = 'half-space-squad-v1';
const DEFAULT_SQUAD = {"club":"","src":"","teams":[{"name":"First team","p":[]}]};   // empty until a save is loaded
const encAttr = a => a.map(v=>String.fromCharCode(96+v)).join('');
function decodeSquad(d){
  const num = s => [...s].map(ch=>clampN(ch.charCodeAt(0)-96, 1, 20));
  return {club:d.club, src:d.src, teams:d.teams.map(t=>({name:t.name, players:t.p.map(([id,name,short,pos,att])=>{
    const a = num(att), q = num(pos);
    return {id, name, short, pos:Object.fromEntries(POS_KEYS.map((k,i)=>[k, q[i]||1])), att:Object.fromEntries(ATT_KEYS.map((k,i)=>[k, a[i]||1]))};
  })}))};
}
function validCompact(d){
  return d && typeof d.club==='string' && Array.isArray(d.teams) && d.teams.length && d.teams.every(t=>typeof t.name==='string' && Array.isArray(t.p) &&
    t.p.every(r=>Array.isArray(r) && r.length===5 && r.every(x=>typeof x==='string') && r[3].length===POS_KEYS.length && r[4].length===ATT_KEYS.length));
}
const pool = () => S.squad ? S.squad.teams[S.team].players : [];
function sqById(id){
  if(!id || !S.squad) return null;
  for(const t of S.squad.teams){ const f = t.players.find(p=>p.id===id); if(f) return f; }
  return null;
}
const sqOf = i => sqById(S.players[i].pid);
const dispName = i => { const s = sqOf(i); return s ? s.short : S.players[i].name; };
const fullName = i => { const s = sqOf(i); return s ? s.name : S.players[i].name; };
const nameOr = i => dispName(i) || lab(S.players[i].ip_at);

/* Position rating (1-20 in the file) for a grid position */
function famKey(code){
  return ({GK:'goa',DL:'dls',DR:'drs',WBL:'wbl',WBR:'wbr',ML:'mls',MR:'mrs',AML:'aml',AMR:'amr'})[code]
      || ({DC:'dce',DM:'dmc',MC:'mce',AMC:'amc',ST:'ace'})[GRID[code][2]];
}
function footNeed(role, code){
  const x = GRID[code][0];
  if(Math.abs(x-.5) < .25) return null;
  const left = x < .5;
  if(['iw','pmw','if'].includes(role)) return left ? 'ri' : 'lf';
  if(['fb','wb','awb','w','wm','pmwb'].includes(role)) return left ? 'lf' : 'ri';
  return null;
}
function roleFit(pl, role, code){
  const [key, sec] = FIT_SPLIT[role];
  let sum = 0, w = 0;
  key.forEach(k=>{ sum += 3*pl.att[k]; w += 3; });
  sec.forEach(k=>{ sum += pl.att[k]; w += 1; });
  const ft = footNeed(role, code);
  if(ft){ sum += 2*pl.att[ft]; w += 2; }
  return sum/w;
}
const famFactor = f => .45 + .55*(clamp(f,1,20)-1)/19;
function effOf(pl, role, code){
  const role_ = roleFit(pl, role, code), pos = posFitObj(pl.att, code), fit = blendFit(role_, pos), fam = pl.pos[famKey(code)] || 1;
  return {fit, role:role_, pos, fam, eff:fit*famFactor(fam)};
}
function slotEff(pl, i){
  const p = S.players[i];
  const a = effOf(pl, p.ip, p.ip_at), b = effOf(pl, p.oop, p.oop_at);
  return {ip:a, oop:b, both:(a.eff+b.eff)/2};
}
const effBand = v => v>=14 ? 'hi' : v<10 ? 'lo' : '';

/* Assignment problem (Hungarian method): rows = the 11 slots, columns = squad players. Minimises total cost. */
function hungarian(a){
  const n = a.length, m = a[0].length, INF = 1e18;
  const u = Array(n+1).fill(0), v = Array(m+1).fill(0), p = Array(m+1).fill(0), way = Array(m+1).fill(0);
  for(let i=1;i<=n;i++){
    p[0] = i; let j0 = 0;
    const minv = Array(m+1).fill(INF), used = Array(m+1).fill(false);
    do{
      used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
      for(let j=1;j<=m;j++) if(!used[j]){
        const cur = a[i0-1][j-1] - u[i0] - v[j];
        if(cur < minv[j]){ minv[j] = cur; way[j] = j0; }
        if(minv[j] < delta){ delta = minv[j]; j1 = j; }
      }
      for(let j=0;j<=m;j++){ if(used[j]){ u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while(p[j0] !== 0);
    do{ const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while(j0);
  }
  const ans = Array(n).fill(-1);
  for(let j=1;j<=m;j++) if(p[j]) ans[p[j]-1] = j-1;
  return ans;
}
function pickBest(){
  const pl = pool(); if(!pl.length) return false;
  const m = Math.max(pl.length, 11);
  const cost = S.players.map((p,i)=>Array.from({length:m},(_,j)=> j<pl.length ? -slotEff(pl[j], i).both : 0));
  const a = hungarian(cost);
  S.players.forEach((p,i)=>{ p.pid = a[i] < pl.length ? pl[a[i]].id : ''; });
  return true;
}
function assignPid(i, id){
  const k = S.players.findIndex((p,j)=>j!==i && id && p.pid===id);
  if(k>=0){ S.players[k].pid = S.players[i].pid; S.players[k].spid = S.players[i].spid; }
  S.players[i].pid = id; S.players[i].spid = 0;
}
async function importFile(file){
  const msg = $('#sqMsg');
  if(/\.fm$/i.test(file.name)){ msg.hidden = true; return loadSave(file); }
  msg.textContent = 'Drop your FM27 save file (.fm) here. Saves are in Documents\\Sports Interactive\\Football Manager 27\\games.'; msg.hidden = false;
}

/* ================= POSITION ENGINE =================
   Line heights per stage: where the back line sits (0 = their goal line, 1 = yours), and how much the distances
   between the lines are squeezed. In possession the team pushes up and gets shorter as the ball goes forward;
   out of possession the block drops and gets more compact. Roles and instructions then move players from there. */
const IP_BACK = [.87, .72, .55], IP_COMP = [1, .92, .78];
const OOP_BACK = [.60, .70, .83], OOP_COMP = [.68, .56, .50];
function ipPos(i, stage){
  const e = effIns();
  const p = S.players[i], code = p.ip_at;
  const [sx, sy] = spot(code);
  const r = IP[p.ip];
  const isGK = code==='GK';
  const ln = lineOf(sy);
  const lineShift = isGK ? 0 : (IP_BACK[stage] - (.81-sy)*IP_COMP[stage]) - sy;
  const mOff = isGK ? 0 : (e.ment-3)*.012;
  let ws = [.82,.91,1,1.09,1.18][e.width];
  if(stage>0 && e.prog===2) ws *= .9;
  if(stage>0 && e.prog===4) ws *= 1.06;
  if(stage===0 && e.bus===0 && ln===0) ws *= 1.08;
  let bx = isGK ? .5 : .5+(sx-.5)*ws;
  if(!isGK && stage>0 && ln>0) bx += e.prog===1 ? -.04 : e.prog===3 ? .04 : 0;
  const by = sy + lineShift - mOff;
  const mult = ({early:[1.2,1,.75], late:[.45,1,1.2], even:[1,1,1]})[r.pat][stage];
  const cdir = sx<.49 ? 1 : sx>.51 ? -1 : 0;
  let x, y;
  if(r.centre) x = bx + (.5-bx)*Math.min(1,mult);
  else if(cdir!==0) x = bx + cdir*r.d[0]*mult;      // positive d[0] drifts inside, negative drifts wider
  else x = bx + Math.max(0, -r.d[0])*mult;          // a central player told to go wide takes the right channel
  if(r.ty!==undefined){ const tgt = r.ty + lineShift - mOff; y = by + (tgt-by)*Math.min(1.15, mult); }
  else y = by - r.d[1]*mult;
  if(!isGK){
    if(r.cat==='run' && stage>0) y += e.recep===2 ? -.015 : e.recep===0 ? .01 : 0;
    if(ln===2 && e.dir>2) y -= .012*(e.dir-2);
    if(ln===1 && e.dir<2) y += .01*(2-e.dir);
    if(stage===0 && e.bus===2 && ln===2) y -= .03;
    if(stage>0 && ln<2){
      const left = sx<.4, right = sx>.6;
      const on = v => (v===1 && left) || (v===2 && right) || (v===3 && (left||right));
      if(on(e.ovl)) y -= .03;                                   // overlap: the wide player goes past on the outside
      if(on(e.unl)){ y -= .02; x += (sx<.5 ? 1 : -1)*.05; }       // underlap: the run goes inside, into the half-space
    }
    if(stage===2 && e.pat===0 && (sx<.2 || sx>.8)) y += .03;
    if(stage===2 && e.pat===2 && ln>0) y -= .01;
    /* Player instructions */
    const sf = [.4,1,1.15][stage];
    const fw = piv(p,'fwd');
    if(fw===2) y -= .03*sf; else if(fw===0) y += .025*sf;
    const aw = piv(p,'awd');
    if(aw===1 && cdir) x += cdir*.045*sf;
    else if(aw===2 && cdir) x -= cdir*.045*sf;
    else if(aw===3){ const ch = sx<.49 ? .30 : sx>.51 ? .70 : .64; x += (ch-x)*.5*sf; }
    if(Math.abs(sx-.5) > .3){
      const cf = piv(p,'crf'), w = [0,.3,1][stage];
      if(cf===1) y -= .045*w; else if(cf===2) y += .045*w;
    }
  } else {
    y = clamp(sy - r.d[1]*mult, .80, .95);
    if(S.tweaks.gkup && stage===2){ x = .46; y = .13; }
  }
  return {base:{x:bx, y:isGK?sy:by}, pos:{x:clamp(x,.05,.95), y:clamp(y,.04,.96)}};
}
function oopPos(i, stage){
  const e = effIns();
  const p = S.players[i], code = p.oop_at;
  const [sx, sy] = spot(code);
  const r = OOP[p.oop];
  const isGK = code==='GK';
  const ln = lineOf(sy);
  const yb = st => OOP_BACK[st] - (.81-sy)*OOP_COMP[st];
  const lineShift = isGK ? 0 : (r.pat==='outlet' ? Math.min(yb(stage), yb(1)) : yb(stage)) - sy;   // outlets stay at mid-block height
  const dl = (e.line-2)*.025 * (ln===0 ? 1 : .5) + (ln===0 ? (e.dlb-1)*.015 : 0);
  const mOff = (e.ment-3)*.006;
  let ws = .9;
  if(stage<2 && e.trap===2) ws *= .93;
  if(stage<2 && e.trap===0) ws *= 1.06;
  let bx = isGK ? .5 : .5+(sx-.5)*ws;
  let by = sy + lineShift - (isGK ? dl*.4 : dl) - (isGK ? 0 : mOff);
  if(!isGK && stage===0 && e.sgk===1 && ln===2) by -= .03;
  let mult = ({press:[1.35,.9,.45], drop:[.6,1,1.3], outlet:[1,1,1], even:[1,1,1]})[r.pat][stage];
  if(r.cat==='press') mult *= 1 + (e.trig-2)*.15;
  const cdir = sx<.49 ? 1 : sx>.51 ? -1 : 0;
  let x = bx + (cdir===0 ? 0 : cdir*r.d[0]*mult);
  let y = by - r.d[1]*mult;
  if(!isGK && stage===2 && Math.abs(sx-.5)>.3){
    if(e.xeng===2){ x += (sx<.5 ? -.02 : .02); y -= .015; }
    if(e.xeng===0){ x += (sx<.5 ? .02 : -.02); }
  }
  if(!isGK){
    const tp = piv(p,'tpr'), w = [1.2,1,.5][stage];
    if(tp===2) y -= .015*w; else if(tp===0) y += .015*w;
  }
  if(isGK) y = clamp(y, .80, .95);
  else if(ln===0) y = Math.min(y, .90);
  return {base:{x:bx, y:by}, pos:{x:clamp(x,.05,.95), y:clamp(y,.04,.96)}};
}
function runTarget(i, from){
  const p = S.players[i]; if(!p.run && !p.target) return null;
  const side = from.x < .5 ? -1 : 1;
  let x = .5;
  if(p.target==='near') x = .5 + side*.08;
  else if(p.target==='far') x = .5 - side*.10;
  else if(!p.target) x = from.x + (.5-from.x)*.6;
  const y = p.run==='line' ? .065 : p.run==='late' ? .15 : .10;
  return {x, y};
}

/* ================= SPACING =================
   Roles move players first. Then teammates whose space is being taken give way: a player following a role
   movement (an Inside Full-Back tucking in, a Half Back dropping) holds firm, and neighbours shift along the line.
   Players only react when someone comes closer than the spacing between their formation positions,
   so an untouched shape stays as set. */
function phasePositions(mode, stage){
  const raw = S.players.map((p,i)=> mode==='ip' ? ipPos(i,stage) : oopPos(i,stage));
  return makeRoom(raw, S.players.map(p=>p.ip_at==='GK'));
}
function makeRoom(raw, isGK, hold){
  const KY = 1.6, RMAX = .30, n = raw.length;   // KY: players on different lines need less sideways room
  const pts = raw.map(r=>({x:r.pos.x, y:r.pos.y}));
  /* Moving across into another lane is what makes a player hold firm; small steps up or back barely count */
  const firm = raw.map((r,i)=> isGK[i] ? 1e9 : Math.max(hold ? hold[i]||0 : 0, 1 + 60*Math.abs(r.pos.x-r.base.x) + 12*Math.abs(r.pos.y-r.base.y)));
  const room = raw.map(a=>raw.map(b=>{ const bd = Math.hypot(a.base.x-b.base.x, (a.base.y-b.base.y)*KY); return Math.min(RMAX, .95*bd, Math.max(.19, .85*bd)); }));
  for(let it=0; it<14; it++){
    for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){
      if(isGK[i] || isGK[j]) continue;
      const si = firm[j]/(firm[i]+firm[j]), sj = 1-si;
      /* Sideways: a right centre-back can be squeezed inside but never pushed out past the right-back */
      /* How much each rule applies is judged from where the roles put them (raw), not from where the pushing has got
         to: judged mid-push, two rules could feed each other and the shape could flip between two answers. */
      const fx = clamp(1 - Math.abs(raw[j].pos.y-raw[i].pos.y)/.08, 0, 1);
      if(fx > 0){
        /* Every rule here fades in and out rather than switching, so a shape changes smoothly as the ball moves.
           Same line (formation lines within about 4 m, fading out by 6 m): they keep their formation order.
           Different lines: they keep the order their roles put them in, fading out as they come level across
           the pitch, where that order flips; there they make room up and back instead. */
        const sl = clamp((.06 - Math.abs(raw[j].base.y-raw[i].base.y))/.02, 0, 1);
        const push = (s, wgt) => { if(!s || wgt<=0) return;
          const gap = s*(pts[j].x-pts[i].x);                   // negative if they have crossed over
          if(gap < room[i][j]){ const o = (room[i][j]-gap)*.5*fx*wgt; pts[i].x -= s*o*si; pts[j].x += s*o*sj; } };
        push(Math.sign(raw[j].base.x-raw[i].base.x) || (j>i ? 1 : -1), sl);
        push(Math.sign(raw[j].pos.x-raw[i].pos.x), (1-sl)*clamp(Math.abs(raw[j].pos.x-raw[i].pos.x)/.04, 0, 1));
      }
      /* Up and back: only players stacked in the same lane make room vertically, in their formation order */
      const dx = pts[j].x-pts[i].x, dy = (pts[j].y-pts[i].y)*KY, d = Math.hypot(dx,dy), bdy = raw[j].base.y-raw[i].base.y;
      const fy = clamp(1 - Math.abs(raw[j].pos.x-raw[i].pos.x)/.12, 0, 1) * .35 * clamp(Math.abs(bdy)/.02, 0, 1);
      if(fy > 0 && d < room[i][j]){
        const sy = Math.sign(bdy);
        const o = (room[i][j]-d)*.5*fy/KY;
        pts[i].y -= sy*o*si; pts[j].y += sy*o*sj;
      }
    }
  }
  return raw.map((r,i)=>({base:r.base, raw:r.pos, pos:{x:clamp(pts[i].x,.05,.95), y:clamp(pts[i].y,.04,.96)}}));
}

/* ================= THE BALL =================
   The ball sets the moment. Its height picks how far through the phase the team is (the stage buttons are just
   ball positions), and its side pulls the team across. In possession the nearest player takes the ball;
   out of possession the nearest player closes it down if it's inside your Line of Engagement. */
const BALL_AT = {ip:[{x:.37,y:.80},{x:.30,y:.525},{x:.80,y:.25}], oop:[{x:.40,y:.18},{x:.58,y:.49},{x:.82,y:.80}]};
const ENGAGE_Y = [0, .35, .55];          // Line of Engagement: ball must be at least this far down the pitch
function phaseT(mode, b){
  if(mode==='ip') return clamp((.80-b.y)/.275, 0, 2);
  return Math.max(clamp((b.y-.18)/.31, 0, 2), effIns().loe);
}
/* home = where the player's position sits across the pitch, so a role that drifts inside still counts as a wide player */
function shiftX(mode, x, bx, isGK, home){
  if(isGK) return x + (bx-.5)*.12;
  if(mode==='ip'){
    const far = (bx-.5)*(home-.5) < 0 && Math.abs(home-.5) > .3;   // the far-side wide player holds the width
    return x + (bx-.5)*(far ? .08 : .30);
  }
  return .5 + (x-.5)*.88 + (bx-.5)*.30;                              // narrower, and across to the ball
}
/* Who takes the ball, shared out by distance: the nearest player has all of it unless someone else is within a few
   metres, then it's shared, so dragging the ball past two players moves it from one to the other instead of
   teleporting either. Returns each player's share (0-1); the shares add up to 1. */
function ballShare(pts, b, skip, band=10){
  const d = pts.map((p,i)=> skip && skip[i] ? Infinity : metres(p,b)), m = Math.min(...d);
  const w = d.map(x=> x===Infinity ? 0 : clamp(1 - (x-m)/band, 0, 1)), sum = w.reduce((a,v)=>a+v, 0);
  return w.map(v=>v/sum);
}
const ramp = (v, at, width) => clamp((v-at)/width + .5, 0, 1);     // a threshold softened over a width
function nearest(pts, b, skip){
  let best = null, bd = Infinity;
  pts.forEach((p,i)=>{ if(skip && skip[i]) return; const d = metres(p,b); if(d<bd){ bd = d; best = i; } });
  return best;
}
function scene(mode, ball){
  const t = phaseT(mode, ball), lo = Math.min(1, Math.floor(t)), f = t-lo;
  const posFn = mode==='ip' ? ipPos : oopPos;
  const isGK = S.players.map(p=>p.ip_at==='GK');
  const mix = (a,b)=>({x:lerp(a.x,b.x,f), y:lerp(a.y,b.y,f)});
  const raw = S.players.map((p,i)=>{
    const A = posFn(i, lo), B = posFn(i, lo+1);
    const r = {base:mix(A.base,B.base), pos:mix(A.pos,B.pos), marks:-1};
    const home = r.base.x;
    r.base.x = shiftX(mode, r.base.x, ball.x, isGK[i], home);
    r.pos.x = shiftX(mode, r.pos.x, ball.x, isGK[i], home);
    return r;
  });
  const opp = S.opp.on ? oppScene(mode, ball) : null;
  const hold = Array(11).fill(0);
  let carrier = null, presser = null, engaged = false, share = Array(11).fill(0);
  if(mode==='ip'){
    share = ballShare(raw.map(r=>r.pos), ball); const spot = {x:ball.x, y:clamp(ball.y+.024, .02, .98)};
    carrier = share.indexOf(Math.max(...share));
    share.forEach((w,i)=>{ if(!w) return; const q = raw[i].pos; raw[i].pos = {x:lerp(q.x, spot.x, w), y:lerp(q.y, spot.y, w)}; hold[i] = Math.pow(1e4, w); });
  } else {
    if(opp) S.players.forEach((p,i)=>{
      if(isGK[i]) return;
      const tight = piv(p,'mrk')===1;
      let k = -1, amt = 0;
      if(piv(p,'mtg')===2 && p.pi && p.pi.mtt){ k = opp.codes.indexOf(p.pi.mtt); amt = tight ? .8 : .65; }
      /* Marking tighter picks up whoever is near, shared out by distance like the ball, so he doesn't jump from one
         man to another when two are about as close */
      let tgt = null;
      if(k<0 && tight){ const sh = ballShare(opp.pos, raw[i].pos, opp.isGK, 6), j = sh.indexOf(Math.max(...sh));
        const dm = metres(opp.pos[j], raw[i].pos);
        if(dm < 18){ k = j; amt = .45*clamp((18-dm)/6, 0, 1);
          tgt = sh.reduce((a,w,q)=>w ? {x:a.x + w*opp.pos[q].x, y:a.y + w*Math.min(.97, opp.pos[q].y+.022)} : a, {x:0, y:0}); } }
      if(k>=0){
        const o = opp.pos[k]; tgt = tgt || {x:o.x, y:Math.min(.97, o.y+.022)};      // goal-side of his man
        raw[i].pos = {x:lerp(raw[i].pos.x, tgt.x, amt), y:lerp(raw[i].pos.y, tgt.y, amt)};
        raw[i].marks = amt>.2 ? k : -1; hold[i] = Math.pow(20, amt/.45);
      }
    });
    const e = effIns();
    /* the Line of Engagement is softened over about 5 m, so the press switches on as the ball crosses it, not in a jump */
    const share = ballShare(raw.map(r=>r.pos), ball, isGK), eng = e.loe===0 ? 1 : ramp(ball.y, ENGAGE_Y[e.loe], .05);
    presser = share.indexOf(Math.max(...share)); engaged = eng >= .5;
    const tgt = {x:ball.x, y:clamp(ball.y+.03, .02, .98)};
    share.forEach((w,i)=>{ if(!w) return;
      const p = S.players[i], tp = piv(p,'tpr');
      const on = .72 + (e.trig-2)*.07 + (tp-1)*.1 + (OOP[p.oop].cat==='press' ? .08 : 0), off = .2 + (tp-1)*.05;
      const k = clamp(lerp(off, on, eng), .1, .95)*w, cur = raw[i].pos;
      raw[i].pos = {x:lerp(cur.x,tgt.x,k), y:lerp(cur.y,tgt.y,k)}; hold[i] = Math.max(hold[i], Math.pow(50, w)); });
  }
  /* Offside: attackers can't stay beyond the other side's last outfield defender */
  if(opp && mode==='ip'){
    /* The most advanced player sits on the last defender; everyone within about 10 m behind that line is squeezed
       back in the same order, so a striker stays ahead of the wide forwards and a playmaker stays between the lines. */
    const last = Math.min(...opp.pos.filter((q,k)=>!opp.isGK[k]).map(q=>q.y));
    const on = last-.008, top = last+.10;
    /* the player on the ball is exempt, in proportion to how much of it he has */
    const ys = raw.map((r,i)=>isGK[i] ? 1 : r.pos.y + share[i]*.5), ymin = Math.min(...ys);
    if(ymin < on) raw.forEach((r,i)=>{ if(!isGK[i] && r.pos.y < top){ const c = on + (r.pos.y-ymin)*(top-on)/(top-ymin); r.pos.y = lerp(c, r.pos.y, share[i]); } });
  }
  const pos = makeRoom(raw, isGK, hold);
  if(opp && mode==='oop'){
    const last = Math.max(...pos.filter((r,i)=>!isGK[i]).map(r=>r.pos.y));
    opp.pos = opp.pos.map((q,k)=> (opp.isGK[k] || q.y <= last+.008) ? q : {x:q.x, y:lerp(last+.008, q.y, opp.share[k])});
  }
  const lanes = (mode==='ip' && opp) ? passLanes(carrier, pos, opp, ball) : null;
  return {mode, t, ball, pos, opp, carrier, presser, engaged, lanes, marks:raw.map(r=>r.marks)};
}
/* The opposition, set up from the same position grid turned round to face you */
function oppScene(mode, ball){
  const codes = SHAPES[S.opp.shape];
  const isGK = codes.map(c=>c==='GK');
  const back = codes.map(c=>c!=='GK' && GRID[c][1]>=.72);      // their defenders
  const b = S.opp.block;
  const raw = codes.map((c,k)=>{
    const [gx, gy] = GRID[c];
    const f = clamp((.81-gy)/.57, 0, 1);         // 0 = their back line, 1 = their front line
    let x, y;
    if(mode==='ip'){                              // they defend
      const back = clamp(ball.y-.24, .12, [.42,.32,.22][b]);   // their line sits about 25 m ahead of the ball, capped by how high they defend
      if(isGK[k]){ x = .5+(ball.x-.5)*.12; y = clamp(back-.16, .03, .12); }
      else { x = .5+((1-gx)-.5)*.82 + (ball.x-.5)*.25; y = back + f*[.30,.27,.24][b]; }
    } else {                                      // they attack
      const back = clamp(ball.y-.32, .10, .55);
      if(isGK[k]){ x = .5; y = clamp(back-.2, .03, .2); }
      else { x = .5+((1-gx)-.5)*1.02 + (ball.x-.5)*.14; y = Math.min(back + f*.42, .85); }
    }
    return {base:{x,y}, pos:{x,y}};
  });
  const hold = Array(codes.length).fill(0);
  let carrier = null, presser = null, share = Array(codes.length).fill(0);
  if(mode==='oop'){
    share = ballShare(raw.map(r=>r.pos), ball, isGK); const spot = {x:ball.x, y:clamp(ball.y-.024, .02, .98)};
    carrier = share.indexOf(Math.max(...share));
    share.forEach((w,i)=>{ if(!w) return; const q = raw[i].pos; raw[i].pos = {x:lerp(q.x, spot.x, w), y:lerp(q.y, spot.y, w)}; hold[i] = Math.pow(1e4, w); });
  } else {
    const share = ballShare(raw.map(r=>r.pos), ball, isGK);
    presser = share.indexOf(Math.max(...share));
    const on = b===0 ? 1 : 1 - ramp(ball.y, b===1 ? .67 : .45, .05);
    share.forEach((w,k)=>{ if(!w) return; const kk = lerp(.2, .75, on)*w, cur = raw[k].pos;
      raw[k].pos = {x:lerp(cur.x,ball.x,kk), y:lerp(cur.y,ball.y-.03,kk)}; hold[k] = Math.pow(50, w); });
  }
  const made = makeRoom(raw, isGK, hold);
  return {codes, isGK, back, pos:made.map(r=>r.pos), carrier, presser, share};
}
function segDist(a, b, p){
  const ax = a.x*MX, ay = a.y*MY, dx = b.x*MX-ax, dy = b.y*MY-ay, qx = p.x*MX, qy = p.y*MY, L = dx*dx+dy*dy;
  const t = L ? clamp(((qx-ax)*dx+(qy-ay)*dy)/L, 0, 1) : 0;
  return Math.hypot(ax+t*dx-qx, ay+t*dy-qy);
}
/* A pass is on if it's within the carrier's range and no opponent stands close to the line of it.
   Range comes from Passing Directness and his Passing Strategy; how close is too close from his Passing Risks. */
function passRange(i){ const p = S.players[i]; return 32 + [-10,-5,0,8,16][effIns().dir] + [-8,0,12][piv(p,'pst')]; }
function passTol(i){ return [3.5,2.5,1.5][piv(S.players[i],'prk')]; }
function passLanes(c, pos, opp, ball){
  const range = passRange(c), tol = passTol(c);
  return S.players.map((q,i)=>{
    if(i===c) return null;
    const to = pos[i].pos, len = metres(ball, to);
    if(len > range) return {to:i, len, open:false, inRange:false, fwd:false};
    /* The check starts 3 m out: a presser right on the ball blocks the passes in his direction, not every pass */
    const s = Math.min(1, 3/Math.max(len, .01)), from = {x:lerp(ball.x,to.x,s), y:lerp(ball.y,to.y,s)};
    const gap = len <= 3 ? Infinity : Math.min(...opp.pos.map(o=>segDist(from, to, o)));
    return {to:i, len, open:gap>=tol, inRange:true, fwd:to.y < ball.y-.03};
  }).filter(Boolean);
}
const LANE_X = [0,.204,.365,.635,.796,1];         // touchline, box edge, six-yard box edge, and back out
const zoneOf = q => { const j = LANE_X.findIndex(v=>v>q.x); return {l: j<0 ? 4 : Math.max(0, j-1), t:clamp(Math.floor(q.y*3),0,2)}; };
function zoneCounts(sc){
  const c = Array.from({length:15},()=>({us:0, them:0}));
  sc.pos.forEach((r,i)=>{ if(S.players[i].ip_at==='GK') return; const z = zoneOf(r.pos); c[z.t*5+z.l].us++; });
  sc.opp.pos.forEach((q,k)=>{ if(sc.opp.isGK[k]) return; const z = zoneOf(q); c[z.t*5+z.l].them++; });
  return c;
}
function freeOpps(sc){
  if(!sc.opp || sc.mode!=='oop') return [];
  const ours = sc.pos.filter((r,i)=>S.players[i].ip_at!=='GK').map(r=>r.pos);
  return sc.opp.pos.map((q,k)=>({k, d:Math.min(...ours.map(o=>metres(o,q)))}))
    .filter(o=>!sc.opp.isGK[o.k] && !sc.opp.back[o.k] && o.k!==sc.opp.carrier && o.d>10);   // their defenders are expected to be free
}

/* ================= PITCH DRAWING ================= */
function el(tag, attrs, parent){ const n = document.createElementNS(NS, tag); for(const k in attrs) n.setAttribute(k, attrs[k]); if(parent) parent.appendChild(n); return n; }
function makePitch(svg){
  svg.innerHTML = '';
  const id = svg.id;
  const defs = el('defs',{},svg);
  const f = el('filter',{id:'zb'+id,x:'-60%',y:'-60%',width:'220%',height:'220%'},defs);
  el('feGaussianBlur',{stdDeviation:'11'},f);
  const mk = (mid, color) => { const m = el('marker',{id:mid,viewBox:'0 0 10 10',refX:'7',refY:'5',markerWidth:'5',markerHeight:'5',orient:'auto-start-reverse'},defs); el('path',{d:'M0,0 L10,5 L0,10 z',fill:color},m); };
  mk('am'+id, 'rgba(255,255,255,.8)');
  mk('ar'+id, 'var(--run-arrow)');
  el('rect',{class:'grass',x:0,y:0,width:W,height:H,rx:8,fill:'var(--grass)'},svg);
  const band = (H-2*M)/12;
  for(let k=0;k<12;k+=2) el('rect',{class:'grass',x:0,y:M+k*band,width:W,height:band,fill:'var(--grass-2)'},svg);
  const hi = el('rect',{x:M,y:M,width:W-2*M,height:(H-2*M)/3,fill:'var(--third-hi)','pointer-events':'none'},svg);
  const L = {stroke:'var(--chalk)','stroke-width':2.2,fill:'none','pointer-events':'none'};
  el('rect',Object.assign({x:M,y:M,width:W-2*M,height:H-2*M},L),svg);
  el('line',Object.assign({x1:M,y1:H/2,x2:W-M,y2:H/2},L),svg);
  el('circle',Object.assign({cx:W/2,cy:H/2,r:81},L),svg);
  el('circle',{cx:W/2,cy:H/2,r:3.5,fill:'var(--chalk)','pointer-events':'none'},svg);
  for(const top of [true,false]){
    const gy = top?M:H-M, s = top?1:-1;
    el('rect',Object.assign({x:W/2-151,y:top?gy:gy-149,width:302,height:149},L),svg);
    el('rect',Object.assign({x:W/2-68,y:top?gy:gy-50,width:136,height:50},L),svg);
    el('circle',{cx:W/2,cy:gy+s*99,r:3.5,fill:'var(--chalk)','pointer-events':'none'},svg);
    el('path',Object.assign({d:`M ${W/2-54} ${gy+s*149} A 81 81 0 0 ${top?0:1} ${W/2+54} ${gy+s*149}`},L),svg);
    el('rect',{x:W/2-37,y:top?gy-10:gy,width:74,height:10,fill:'none',stroke:'var(--chalk)','stroke-width':2.2,'pointer-events':'none'},svg);
  }
  for(const t of [1/3,2/3]) el('line',{x1:M,y1:py(t),x2:W-M,y2:py(t),stroke:'var(--chalk)','stroke-width':1.2,'stroke-dasharray':'2 8','pointer-events':'none'},svg);
  const P = {svg, hi, mode:'ip', zc:[], cells:el('g',{class:'cells'},svg), zones:el('g',{class:'zones'},svg), moves:el('g',{class:'moves'},svg), ghosts:el('g',{},svg),
    lanes:el('g',{class:'lanes'},svg), marks:el('g',{class:'marks'},svg), runs:el('g',{class:'runs'},svg), gridpts:el('g',{class:'gridpts'},svg),
    oppL:el('g',{},svg), players:el('g',{},svg), n:[], o:[], gp:{}, scene:null};
  for(let t=0;t<3;t++) for(let l=0;l<5;l++){
    const x0 = px(LANE_X[l]), x1 = px(LANE_X[l+1]), y0 = py(t/3), y1 = py((t+1)/3);
    const rect = el('rect',{x:x0,y:y0,width:x1-x0,height:y1-y0,opacity:0},P.cells);
    const txt = el('text',{class:'ztxt',x:(x0+x1)/2,y:y0+19},P.cells);
    P.zc.push({rect, txt});
  }
  OUTFIELD.forEach(c=>{
    const g = el('g',{class:'gp',transform:`translate(${px(GRID[c][0])},${py(GRID[c][1])})`},P.gridpts);
    el('circle',{r:22},g);
    const t = el('text',{y:4.5},g); t.textContent = lab(c);
    P.gp[c] = g;
  });
  for(let k=0;k<11;k++){
    const g = el('g',{class:'oppd'},P.oppL);
    el('circle',{class:'fr',r:22},g);
    el('circle',{class:'od',r:15},g);
    const t = el('text',{y:4},g);
    P.o.push({g, t});
  }
  for(let i=0;i<11;i++){
    const zg = el('g',{class:'zg'},P.zones);
    const zone = el('ellipse',{cx:0,cy:0,rx:40,ry:40,filter:`url(#zb${id})`,opacity:.26},zg);
    const mv = el('line',{class:'mv',stroke:'rgba(255,255,255,.8)','stroke-width':1.8,'stroke-dasharray':'4 6',opacity:0,'marker-end':`url(#am${id})`},P.moves);
    const gline = el('line',{class:'gline',stroke:'rgba(255,255,255,.7)','stroke-width':1.3,'stroke-dasharray':'2 5',opacity:0},P.ghosts);
    const ga = el('circle',{r:5,fill:'var(--ip)',opacity:0},P.ghosts);
    const gb = el('circle',{r:5,fill:'var(--oop)',opacity:0},P.ghosts);
    const run = el('path',{class:'run',fill:'none',stroke:'var(--run-arrow)','stroke-width':2.4,'stroke-dasharray':'7 5',opacity:0,'marker-end':`url(#ar${id})`},P.runs);
    const runDot = el('circle',{r:9,fill:'none',stroke:'var(--run-arrow)','stroke-width':1.6,opacity:0},P.runs);
    const g = el('g',{class:'pl',tabindex:0,role:'button','data-i':i},P.players);
    el('circle',{class:'halo',r:29},g);
    const disc = el('circle',{class:'disc',r:21},g);
    const code = el('text',{class:'code',y:5},g);
    const tag = el('text',{class:'tag',y:40},g);
    g.addEventListener('pointerdown', ev=>{ if(ev.button===0) startDrag(ev, P, i); });
    g.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); select(i); } });
    P.n.push({g,disc,code,tag,zone,zg,mv,gline,ga,gb,run,runDot});
  }
  P.ballG = el('g',{class:'ball',tabindex:0,role:'button','aria-label':'Ball. Drag it, or use the arrow keys, to move it.'},svg);
  el('circle',{r:18,fill:'transparent'},P.ballG);
  el('circle',{class:'bc',r:8.5},P.ballG);
  P.ballG.addEventListener('pointerdown', ev=>startBallDrag(ev, P));
  P.ballG.addEventListener('keydown', ev=>{
    const d = {ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[ev.key];
    if(!d || !(P.mode==='ip'||P.mode==='oop')) return;
    ev.preventDefault();
    const b = S.ball[P.mode]; S.ball[P.mode] = {x:clamp(b.x+d[0],.02,.98), y:clamp(b.y+d[1],.01,.99)};
    liveUpdate(P); save();
  });
  /* Tap the grass to put the ball there */
  svg.addEventListener('click', ev=>{
    if(!(P.mode==='ip'||P.mode==='oop') || !ev.target.classList.contains('grass')) return;
    S.ball[P.mode] = toBall(svgPoint(svg, ev));
    liveUpdate(P); save();
  });
  return P;
}

/* ---- Drag a player to a new grid position ---- */
let DRAG = null;
function svgPoint(svg, ev){ const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
function nearestCode(P, x, y){
  let best = null, bd = 1e9;
  for(const c of OUTFIELD){ const d = Math.hypot(px(GRID[c][0])-x, py(GRID[c][1])-y); if(d<bd){ bd=d; best=c; } }
  return bd < 70 ? best : null;
}
function startDrag(ev, P, i){
  if(ev.button!==undefined && ev.button!==0) return;
  const canDrag = (P.mode==='ip' || P.mode==='oop') && S.players[i].ip_at!=='GK';
  DRAG = {P, i, x0:ev.clientX, y0:ev.clientY, moved:false, canDrag, hot:null};
  P.n[i].g.setPointerCapture(ev.pointerId);
  const g = P.n[i].g;
  const move = e => {
    if(!DRAG) return;
    if(!DRAG.moved && Math.hypot(e.clientX-DRAG.x0, e.clientY-DRAG.y0) > 6 && DRAG.canDrag){
      DRAG.moved = true; g.classList.add('drag'); P.svg.classList.add('dragging');
      const codes = P.mode==='ip' ? ipCodes() : oopCodes();
      OUTFIELD.forEach(c=>P.gp[c].classList.toggle('taken', codes.includes(c)));
    }
    if(DRAG.moved){
      const pt = svgPoint(P.svg, e);
      g.style.transform = `translate(${pt.x}px,${pt.y}px)`;
      const hot = nearestCode(P, pt.x, pt.y);
      if(hot!==DRAG.hot){ if(DRAG.hot) P.gp[DRAG.hot].classList.remove('hot'); if(hot) P.gp[hot].classList.add('hot'); DRAG.hot = hot; }
    }
  };
  const up = e => {
    g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up);
    const d = DRAG; DRAG = null;
    if(!d) return;
    g.classList.remove('drag'); P.svg.classList.remove('dragging');
    if(d.hot) P.gp[d.hot].classList.remove('hot');
    if(!d.moved){ select(i); return; }
    if(d.hot) moveTo(P.mode, i, d.hot);
    else renderPitch();
  };
  g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
}
function moveTo(phase, i, code){
  const key = phase==='ip' ? 'ip_at' : 'oop_at';
  const cur = S.players[i][key];
  if(code===cur || code==='GK' || cur==='GK'){ renderPitch(); return; }
  const k = S.players.findIndex(p=>p[key]===code);
  if(k>=0) S.players[k][key] = cur;
  S.players[i][key] = code;
  fixRoles();
  S.preset = null; S.sel = i;
  renderAll();
}
/* ---- Drag the ball ---- */
const toBall = pt => ({x:clamp((pt.x-M)/(W-2*M), .02, .98), y:clamp((pt.y-M)/(H-2*M), .01, .99)});
function startBallDrag(ev, P){
  if(!(P.mode==='ip'||P.mode==='oop') || (ev.button!==undefined && ev.button!==0)) return;
  const g = P.ballG; g.setPointerCapture(ev.pointerId);
  g.classList.add('drag'); P.svg.classList.add('live');
  let raf = 0;
  const move = e => {
    S.ball[P.mode] = toBall(svgPoint(P.svg, e));
    if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; liveUpdate(P); });
  };
  const up = () => {
    g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up);
    g.classList.remove('drag'); P.svg.classList.remove('live');
    liveUpdate(P); save();
  };
  g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
}
function liveUpdate(P){
  drawPitch(P, P.mode);
  stageBar(P===S.P1 ? $('#stageA') : $('#stageB'), P.mode);
  renderNote();
  renderBall();
}

function wrap(text, max){
  const words = text.split(' '), lines = [];
  let cur = '';
  for(const w of words){ if((cur+' '+w).trim().length > max && cur){ lines.push(cur); cur = w; } else cur = (cur+' '+w).trim(); }
  if(cur) lines.push(cur);
  return lines.slice(0,3);
}
/* A label line is [text, class, extra]: extra is the effectiveness figure shown after the name */
function tagLines(name, role, where, extra){
  const lines = [];
  if(name || extra) lines.push([name||'', 'nm', extra]);
  if(role) wrap(role, where==='left'||where==='right' ? 12 : 15).forEach(l=>lines.push([l,'']));
  return lines;
}
const lineLen = l => l[0].length + (l[2] ? l[2].t.length + 1 : 0);
function tagBox(x, y, lines, where){
  const w = Math.max(1, ...lines.map(lineLen))*7.6, h = lines.length*17;
  if(where==='below') return [x-w/2, y+27, x+w/2, y+27+h];
  if(where==='above') return [x-w/2, y-27-h, x+w/2, y-27];
  if(where==='right') return [x+27, y-h/2, x+27+w, y+h/2];
  return [x-27-w, y-h/2, x-27, y+h/2];
}
/* Place each label where it overlaps the fewest discs and other labels, preferring below, then above, then the sides */
function placeLabels(points, linesFor, obstacles){
  const SIDES = ['below','above','right','left'];
  const discs = points.map(([x,y])=>[x-23,y-23,x+23,y+23]);
  const ov = (a,b)=> Math.max(0, Math.min(a[2],b[2])-Math.max(a[0],b[0])) * Math.max(0, Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  const order = points.map((_,i)=>i).sort((a,b)=>points[a][1]-points[b][1] || points[a][0]-points[b][0]);
  const placed = [], res = [];
  for(const i of order){
    let best = 'below', bestScore = Infinity;
    for(const where of SIDES){
      const lines = linesFor(i, where);
      if(!lines.length){ best = 'below'; break; }
      const b = tagBox(points[i][0], points[i][1], lines, where);
      let s = SIDES.indexOf(where)*.5;
      discs.forEach((d,k)=>{ if(k!==i) s += ov(b,d)*2; });
      (obstacles||[]).forEach(o=>{ s += ov(b,o); });
      placed.forEach(pb=>{ s += ov(b,pb); });
      if(b[0]<4 || b[2]>W-4 || b[1]<4 || b[3]>H-4) s += 5000;
      if(s<bestScore){ bestScore = s; best = where; }
      if(s<1) break;
    }
    res[i] = best;
    const lines = linesFor(i, best);
    if(lines.length) placed.push(tagBox(points[i][0], points[i][1], lines, best));
  }
  return res;
}
function setTag(t, lines, where){
  while(t.firstChild) t.removeChild(t.firstChild);
  const LH = 17, side = where==='left' ? -28 : where==='right' ? 28 : 0;
  const y = where==='above' ? -30 - (lines.length-1)*LH : where==='below' ? 40 : 5 - (lines.length-1)*LH/2;
  t.setAttribute('y', y);
  t.style.textAnchor = where==='left' ? 'end' : where==='right' ? 'start' : 'middle';
  lines.forEach(([txt,cls,extra],k)=>{
    const s = el('tspan',{x:side,dy:k===0?0:LH},t); if(cls) s.setAttribute('class',cls); s.textContent = txt;
    if(extra){ const e = el('tspan',{class:'ef '+extra.cls},t); e.textContent = (txt ? ' ' : '') + extra.t; }
  });
}

function drawPitch(P, mode){
  P.mode = mode;
  const live = mode==='ip' || mode==='oop';
  P.svg.classList.toggle('combined', !live);
  P.hi.style.opacity = live ? 1 : 0;
  let sc = null, spots;
  if(live){
    sc = scene(mode, S.ball[mode]);
    const st = Math.round(sc.t);
    P.hi.setAttribute('y', py((mode==='ip' ? 2-st : st)/3));
    spots = sc.pos.map(r=>({cur:r.pos, base:r.base}));
  } else {
    const a = phasePositions('ip', Math.round(phaseT('ip', S.ball.ip))), b = phasePositions('oop', Math.round(phaseT('oop', S.ball.oop)));
    spots = a.map((r,i)=>{ const c = {x:(r.pos.x+b[i].pos.x)/2, y:(r.pos.y+b[i].pos.y)/2}; return {cur:c, base:c, ip:r.pos, oop:b[i].pos}; });
  }
  P.scene = sc;
  const opp = sc && sc.opp, show = S.opp.show;

  /* Opposition */
  /* Ring free opponents that matter: in your half, or near enough to the ball to receive the next pass */
  const free = new Set((sc && show.free) ? freeOpps(sc).filter(o=>opp.pos[o.k].y>.45 || metres(opp.pos[o.k], sc.ball)<25).map(o=>o.k) : []);
  P.o.forEach((n,k)=>{
    if(!opp){ n.g.style.opacity = 0; return; }
    const q = opp.pos[k];
    n.g.style.opacity = 1;
    n.g.style.transform = `translate(${px(q.x)}px,${py(q.y)}px)`;
    n.t.textContent = lab(opp.codes[k]);
    n.g.classList.toggle('free', free.has(k));
  });
  /* Zone counts */
  const zc = (opp && show.zones) ? zoneCounts(sc) : null;
  P.zc.forEach((z,k)=>{
    if(!zc){ z.rect.setAttribute('opacity',0); z.txt.textContent = ''; return; }
    const {us, them} = zc[k];
    z.rect.setAttribute('fill', us>them ? 'var(--good)' : 'var(--warn)');
    z.rect.setAttribute('opacity', us===them ? 0 : Math.min(.34, .12 + .08*Math.abs(us-them)));
    z.txt.textContent = (us||them) ? `${us}v${them}` : '';
  });

  const ballPt = live ? [px(sc.ball.x), py(sc.ball.y)] : null;
  const obstacles = [];
  if(opp) opp.pos.forEach(q=>obstacles.push([px(q.x)-17, py(q.y)-17, px(q.x)+17, py(q.y)+17]));
  if(ballPt) obstacles.push([ballPt[0]-10, ballPt[1]-10, ballPt[0]+10, ballPt[1]+10]);

  const roleKey = i => mode==='ip' ? S.players[i].ip : S.players[i].oop;
  const codeAt = i => mode==='oop' ? S.players[i].oop_at : S.players[i].ip_at;
  const effs = S.players.map((p,i)=>{
    const sp = live && sqOf(i); if(!sp) return null;
    const v = effOf(sp, roleKey(i), codeAt(i)).eff;
    return {t:f1(v), cls:effBand(v)};
  });
  const roleName = i => mode==='ip' ? IP[S.players[i].ip].name : mode==='oop' ? OOP[S.players[i].oop].name : '';
  const linesFor = (i, where) => tagLines(dispName(i), roleName(i), where, effs[i]);
  const places = placeLabels(spots.map(s=>[px(s.cur.x), py(s.cur.y)]), linesFor, obstacles);
  S.players.forEach((p,i)=>{
    const n = P.n[i];
    const {cur, base} = spots[i];
    let role = null, cat = null;
    if(mode==='ip'){ role = IP[p.ip]; cat = CATS.ip[role.cat]; }
    else if(mode==='oop'){ role = OOP[p.oop]; cat = CATS.oop[role.cat]; }
    const X = px(cur.x), Y = py(cur.y);
    n.g.style.transform = `translate(${X}px,${Y}px)`;
    n.zg.style.transform = `translate(${X}px,${Y}px)`;
    n.g.classList.toggle('gk', p.ip_at==='GK');
    n.disc.setAttribute('stroke', cat ? `var(${cat[1]})` : 'var(--c-bal)');
    n.code.textContent = lab(codeAt(i));
    setTag(n.tag, linesFor(i, places[i]), places[i]);
    n.g.classList.toggle('sel', S.sel===i);
    n.g.setAttribute('aria-label', `${fullName(i)||lab(p.ip_at)}: ${IP[p.ip].name} at ${lab(p.ip_at)} in possession, ${OOP[p.oop].name} at ${lab(p.oop_at)} out of possession`);
    if(role){
      const roam = mode==='ip' && piv(p,'fom')===1 ? 1.4 : 1;
      n.zone.setAttribute('rx', role.zone[0]*(W-2*M)/1.7*roam);
      n.zone.setAttribute('ry', role.zone[1]*(H-2*M)/1.7*roam);
      n.zone.setAttribute('fill', `var(${cat[1]})`);
    }
    n.zg.style.opacity = role ? 1 : 0;
    const dist = Math.hypot(cur.x-base.x, cur.y-base.y);
    const isBallMan = sc && (i===sc.carrier || i===sc.presser);
    if(role && dist>.02 && !isBallMan){
      const bx = px(base.x), by = py(base.y), len = Math.hypot(X-bx, Y-by), t = 1 - 26/len;
      n.mv.setAttribute('x1',bx); n.mv.setAttribute('y1',by);
      n.mv.setAttribute('x2',bx+(X-bx)*t); n.mv.setAttribute('y2',by+(Y-by)*t);
      n.mv.setAttribute('opacity',.6);
    } else n.mv.setAttribute('opacity',0);
    const gOn = !live;
    if(gOn){
      for(const [c,v] of [[n.ga,spots[i].ip],[n.gb,spots[i].oop]]){ c.setAttribute('cx',px(v.x)); c.setAttribute('cy',py(v.y)); }
      n.gline.setAttribute('x1',px(spots[i].ip.x)); n.gline.setAttribute('y1',py(spots[i].ip.y));
      n.gline.setAttribute('x2',px(spots[i].oop.x)); n.gline.setAttribute('y2',py(spots[i].oop.y));
    }
    n.ga.setAttribute('opacity', gOn?.95:0); n.gb.setAttribute('opacity', gOn?.95:0); n.gline.setAttribute('opacity', gOn?.55:0);
    const tgt = (mode==='ip' && sc.t>=1.5 && i!==sc.carrier && BOX_GROUPS.includes(groupOf(ipCodes(), p.ip_at))) ? runTarget(i, cur) : null;
    if(tgt){
      const tx = px(tgt.x), ty = py(tgt.y), sx0 = X, sy0 = Y - 22;
      const cx = (sx0+tx)/2 + (tx>sx0 ? -40 : 40), cy = (sy0+ty)/2;
      n.run.setAttribute('d', `M ${sx0} ${sy0} Q ${cx} ${cy} ${tx} ${ty+10}`);
      n.run.setAttribute('opacity', 1);
      n.runDot.setAttribute('cx', tx); n.runDot.setAttribute('cy', ty);
      n.runDot.setAttribute('opacity', .9);
    } else { n.run.setAttribute('opacity',0); n.runDot.setAttribute('opacity',0); }
  });

  /* Passing lanes and marking lines */
  P.lanes.innerHTML = ''; P.marks.innerHTML = '';
  if(sc && sc.lanes && show.lanes){
    sc.lanes.filter(l=>l.open).forEach(l=>{
      const a = sc.ball, b = sc.pos[l.to].pos;
      const ax = px(a.x), ay = py(a.y), bx = px(b.x), by = py(b.y), len = Math.hypot(bx-ax, by-ay), t = len ? 1 - 25/len : 0;
      el('line',{x1:ax,y1:ay,x2:ax+(bx-ax)*t,y2:ay+(by-ay)*t,class:l.fwd?'fwd':''},P.lanes);
    });
  }
  if(sc && opp && show.free && mode==='oop'){
    sc.marks.forEach((k,i)=>{ if(k<0) return; const a = sc.pos[i].pos, b = opp.pos[k]; el('line',{x1:px(a.x),y1:py(a.y),x2:px(b.x),y2:py(b.y)},P.marks); });
  }
  /* Ball */
  P.ballG.style.display = live ? '' : 'none';
  if(live) P.ballG.style.transform = `translate(${ballPt[0]}px,${ballPt[1]}px)`;
}

function stageBar(host, mode){
  host.innerHTML = '';
  host.hidden = !(mode==='ip' || mode==='oop');
  if(host.hidden) return;
  const names = mode==='ip' ? IP_STAGES : OOP_STAGES;
  const cur = Math.round(phaseT(mode, S.ball[mode]));
  names.forEach((nm,k)=>{
    const b = document.createElement('button');
    b.setAttribute('aria-pressed', String(cur===k));
    b.innerHTML = esc(nm) + (mode==='oop' && S.ins.loe===k ? '<span class="eng">Engages here</span>' : '');
    b.title = 'Move the ball to a typical ' + nm.toLowerCase() + ' position';
    b.addEventListener('click',()=>{ S.ball[mode] = Object.assign({}, BALL_AT[mode][k]); renderPitch(); renderBall(); save(); });
    host.appendChild(b);
  });
}

function renderNote(){
  const v = S.view;
  const st = m => Math.round(phaseT(m, S.ball[m]));
  const hasRuns = S.players.some(p=>(p.run||p.target) && BOX_GROUPS.includes(groupOf(ipCodes(), p.ip_at)));
  const tw = TWEAKS.filter(t=>S.tweaks[t.k]).map(t=>t.name);
  let note = {
    ip:`<b>In possession, ${IP_STAGES[st('ip')]}.</b> Drag the ball and the team moves with it. Drag a player to change the shape.`,
    oop:`<b>Out of possession, ${OOP_STAGES[st('oop')]}.</b> Drag the ball to move their attack. Drag a player to change the shape.`,
    both:'<b>Both shapes side by side.</b> Each pitch has its own ball. Drag players on either pitch to reshape that phase.',
    combined:'<b>Average position between phases.</b> Orange dot is in possession, blue dot is out of possession.',
  }[v];
  if((v==='ip'||v==='both') && hasRuns && st('ip')!==2) note += ' Box movement shows once the ball reaches the final third.';
  if(tw.length) note += ` <b>Tweaks on:</b> ${esc(tw.join(', '))}.`;
  $('#note').innerHTML = note;
}
function renderPitch(){
  const v = S.view;
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.view===v)));
  $('#duo').classList.toggle('both', v==='both');
  if(v==='both'){ drawPitch(S.P1,'ip'); drawPitch(S.P2,'oop'); stageBar($('#stageA'),'ip'); stageBar($('#stageB'),'oop'); }
  else { drawPitch(S.P1, v); stageBar($('#stageA'), v); }

  const legend = [];
  if(v==='ip' || v==='both') Object.values(CATS.ip).forEach(([l,c])=>legend.push(`<span><i style="border-color:var(${c})"></i>${l}</span>`));
  if(v==='oop' || v==='both') Object.values(CATS.oop).forEach(([l,c])=>{ if(v==='both' && l==='Balanced') return; legend.push(`<span><i style="border-color:var(${c})"></i>${l}</span>`); });
  if(v==='ip' || v==='both') legend.push('<span><i class="arrow"></i>Box movement</span>');
  if(v!=='combined'){
    if(S.opp.on) legend.push('<span><i class="opp"></i>Opposition</span>');
    if(S.opp.on && S.opp.show.lanes && v!=='oop') legend.push('<span><i class="lane"></i>Open pass</span><span><i class="lane fwd"></i>Open forward pass</span>');
    if(S.opp.on && S.opp.show.free && v!=='ip') legend.push('<span><i class="freek"></i>Free opponent</span>');
    if(S.opp.on && S.opp.show.zones) legend.push('<span>Zone counts: yours v theirs</span>');
    if(S.squad) legend.push('<span>Number after a name: effectiveness in that role</span>');
  }
  if(v==='combined') legend.push('<span><i style="border-color:var(--ip);background:var(--ip)"></i>In possession</span>','<span><i style="border-color:var(--oop);background:var(--oop)"></i>Out of possession</span>');
  $('#legend').innerHTML = legend.join('');
  renderNote();
}

/* ================= AT THE BALL =================
   Distances are in metres on a 105 x 68 m pitch, measured from the board. */
function analyse(mode, sc){
  const pos = sc.pos.map(r=>r.pos), b = sc.ball, opp = sc.opp;
  const of = S.players.map((p,i)=>i).filter(i=>S.players[i].ip_at!=='GK');
  const xs = of.map(i=>pos[i].x), ys = of.map(i=>pos[i].y);
  const width = (Math.max(...xs)-Math.min(...xs))*MX, length = (Math.max(...ys)-Math.min(...ys))*MY;
  const m = v => `${Math.round(v)} m`;
  const who = i => esc(nameOr(i));
  const stats = [], warns = [];
  const oppOut = opp ? opp.pos.map((_,k)=>k).filter(k=>!opp.isGK[k]) : [];
  const near15 = opp ? [pos.filter(q=>metres(q,b)<=15).length, opp.pos.filter(q=>metres(q,b)<=15).length] : null;
  if(mode==='ip'){
    const c = sc.carrier;
    const role = IP[S.players[c].ip].name;
    stats.push(['On the ball', `${who(c)}<small>${esc(role)}</small>`, 'wide']);
    stats.push(['Team width', m(width)], ['Team length', m(length)]);
    const ahead = of.filter(i=>i!==c && pos[i].y < b.y-.01).length;
    stats.push(['Ahead of the ball', String(ahead)]);
    const usBehind = of.filter(i=>i!==c && pos[i].y > b.y+.01).length;
    if(opp){
      const themBehind = oppOut.filter(k=>opp.pos[k].y > b.y+.01).length;
      stats.push(['Behind the ball', `${usBehind} v ${themBehind}`], ['Within 15 m', `${near15[0]} v ${near15[1]}`]);
      const open = sc.lanes.filter(l=>l.open), fwd = open.filter(l=>l.fwd);
      stats.push(['Open passes', `${open.length} <small>${fwd.length} forward</small>`], ['Pass range', m(passRange(c))]);
      if(!open.length) warns.push(['warn', `Nothing is open from ${who(c)} within ${m(passRange(c))}. They'll have to carry it, go long or risk losing it.`]);
      else if(!fwd.length) warns.push(['info', `Only sideways or backward passes are open from ${who(c)}.`]);
      if(themBehind>0 && usBehind<=themBehind) warns.push(['warn', `Rest defence is ${usBehind} v ${themBehind}: they have as many players goal-side of the ball as you have behind it. A turnover here leaves you level or short.`]);
      if(near15[1] >= near15[0]+2) warns.push(['warn', `Outnumbered around the ball, ${near15[0]} v ${near15[1]} within 15 m. Short passing here is risky.`]);
      else if(near15[0] >= near15[1]+2) warns.push(['good', `Overload around the ball, ${near15[0]} v ${near15[1]} within 15 m.`]);
      const prs = opp.presser;
      if(prs!==null && metres(opp.pos[prs], b) < 5) warns.push(['info', `Their ${lab(opp.codes[prs])} is pressing ${who(c)} from ${m(metres(opp.pos[prs], b))}.`]);
    } else stats.push(['Behind the ball', String(usBehind)]);
    if(sc.t>=1.5 && width<40) warns.push(['info', `The attack is only ${m(width)} wide. The penalty box is 40 m wide, so there's little room to stretch them.`]);
    if(length>62) warns.push(['warn', `The team is spread over ${m(length)} from back to front. Passes between the lines will be long and easy to cut out.`]);
    const pc = S.players[c];
    const onBall = [['drf',2,'dribbles more'],['drf',0,'dribbles less'],['drd',1,'cuts inside'],['drd',2,'runs wide'],['pst',2,'looks for longer passes'],['pst',0,'keeps passes short'],['prk',2,'takes more risks'],['prk',0,'takes fewer risks'],['sho',2,'shoots more often'],['hub',1,'holds the ball up']]
      .filter(([k,v])=>piv(pc,k)===v).map(x=>x[2]);
    if(onBall.length) warns.push(['info', `${who(c)} ${onBall.join(', ')} (player instructions).`]);
  } else {
    const p = sc.presser, dp = metres(pos[p], b);
    stats.push(['Closing down', `${who(p)}<small>${sc.engaged ? m(dp)+' from the ball' : 'holding, ball outside your engagement line'}</small>`, 'wide']);
    stats.push(['Block width', m(width)], ['Block length', m(length)]);
    const inLine = (i,l) => lineOf(GRID[S.players[i].oop_at][1])===l && OOP[S.players[i].oop].cat!=='outlet';   // outlets aren't part of the block
    const back = of.filter(i=>inLine(i,0)), mid = of.filter(i=>inLine(i,1));
    const avg = l => l.reduce((a,i)=>a+pos[i].y,0)/l.length;
    let gap = null;
    if(back.length){
      const by = avg(back);
      stats.push(['Line from goal', m((1-by)*MY)]);
      if(mid.length){ gap = (by-avg(mid))*MY; stats.push(['Defence to midfield', m(gap)]); }
      if(sc.t<.5 && (1-by)*MY > 38) warns.push(['info', `There's ${m((1-by)*MY)} behind your defensive line. A ball over the top needs quick centre-backs or a keeper who comes off their line.`]);
    }
    if(gap!==null && gap>14) warns.push(['warn', `${m(gap)} between defence and midfield. A pass into that space takes your whole midfield out of the game.`]);
    if(sc.engaged && dp>7) warns.push(['warn', `Nobody gets close to the ball. The nearest player, ${who(p)}, is ${m(dp)} away.`]);
    if(!sc.engaged) warns.push(['info', 'The ball is outside your Line of Engagement, so the team holds its shape instead of pressing.']);
    if(opp){
      const usBehind = of.filter(i=>pos[i].y > b.y+.01).length, themBehind = oppOut.filter(k=>k!==opp.carrier && opp.pos[k].y > b.y+.01).length;
      stats.push(['Behind the ball', `${usBehind} v ${themBehind}`], ['Within 15 m', `${near15[0]} v ${near15[1]}`]);
      const free = freeOpps(sc), danger = free.filter(o=>opp.pos[o.k].y>.45).sort((a,b)=>b.d-a.d);
      stats.push(['Free in your half', `${danger.length}<small>midfielders and forwards</small>`]);
      danger.slice(0,3).forEach(o=>warns.push(['warn', `Their ${lab(opp.codes[o.k])} is free. Your nearest player is ${m(o.d)} away.`]));
      if(danger.length>3) warns.push(['warn', `${danger.length-3} more of their players are free in your half.`]);
      if(themBehind && usBehind <= themBehind) warns.push(['warn', `Only ${usBehind} of your outfield players ${usBehind===1?'is':'are'} goal-side of the ball, against ${themBehind} of theirs.`]);
      if(near15[1] > near15[0]) warns.push(['warn', `They outnumber you around the ball, ${near15[0]} v ${near15[1]} within 15 m.`]);
    }
  }
  return {stats, warns};
}
function renderBall(){
  const host = $('#atBall'), v = S.view;
  if(v==='combined'){ host.innerHTML = '<p class="empty">Switch to In Possession or Out of Possession to move the ball and read the shape around it.</p>'; return; }
  const list = v==='both' ? [['ip',S.P1],['oop',S.P2]] : [[v,S.P1]];
  host.innerHTML = list.map(([mode,P])=>{
    const a = analyse(mode, P.scene);
    return (v==='both' ? `<div class="phase-h"><i style="background:var(--${mode})"></i><span class="lbl">${mode==='ip'?'In possession':'Out of possession'}</span></div>` : '') +
      `<dl class="stats">${a.stats.map(([k,val,w])=>`<div class="${w||''}"><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>` +
      (a.warns.length ? `<ul class="checks">${a.warns.map(([c,t])=>`<li class="${c}">${t}</li>`).join('')}</ul>` : '');
  }).join('') + (S.opp.on ? '' : '<p class="small">Turn on the opposition to see passing options, free players and numbers around the ball.</p>');
}

/* ================= INSPECTOR ================= */
function select(i){ S.sel = (S.sel===i) ? null : i; if(S.sel!==null) dockShow('player'); renderInspector(); renderPitch(); renderSquad(); }
function opts(list, dict, cur){ return list.map(k=>`<option value="${k}"${k===cur?' selected':''}>${esc(dict[k].name)}</option>`).join(''); }
function catChip(phase, r){ const [l,c] = CATS[phase][r.cat]; return `<span class="cat" style="color:var(${c});border-color:var(${c})">${l}</span>`; }
function posOptions(phase, cur){
  const key = phase==='ip' ? 'ip_at' : 'oop_at';
  return OUTFIELD.map(c=>{
    const who = S.players.findIndex(p=>p[key]===c);
    const lbl = who<0 ? `${lab(c)} (empty)` : who===S.sel ? lab(c) : `${lab(c)} (swap with ${nameOr(who)})`;
    return `<option value="${c}"${c===cur?' selected':''}>${esc(lbl)}</option>`;
  }).join('');
}
function fitBlock(sp, role, code){
  const r = effOf(sp, role, code);
  const [key] = FIT_SPLIT[role], ft = footNeed(role, code);
  const keys = key.map(k=>`${ATT_NAME[k]} ${sp.att[k]}`).concat(ft ? [`${ATT_NAME[ft]} ${sp.att[ft]}`] : []);
  const pk = posTopAtts(code).map(k=>`${ATT_NAME[k]} ${sp.att[k]}`);
  return `<div class="fit"><div><span>Role fit</span><b>${f1(r.role)}</b></div><div><span>Position fit</span><b>${r.pos===null ? '–' : f1(r.pos)}</b></div><div><span>Position rating</span><b>${r.fam}<small> / 20</small></b></div><div class="${effBand(r.eff)}"><span>Effectiveness</span><b>${f1(r.eff)}</b></div></div>
    <p class="keys"><b>Role:</b> ${esc(keys.join(' · '))}</p>${pk.length ? `<p class="keys"><b>Position:</b> ${esc(pk.join(' · '))}</p>` : ''}`;
}
function piControl(d, p){
  const v = piv(p, d.k);
  return `<label class="field pi"><span>${esc(d.name)}${d.mv ? '<i class="mvd" title="Changes where they stand on the board"></i>' : ''}</span>
    <select data-pi="${d.k}">${d.o.map((o,k)=>`<option value="${k}"${k===v?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
}
function renderInspector(){
  const host = $('#insp');
  const i = S.sel;
  if(i===null){
    host.innerHTML = `<span class="lbl">Player</span><p class="empty">Select a player to set their roles and instructions${S.squad ? ' and to pick who plays there' : ''}. Drag a player on the pitch to move them to a different position. Right-click one for quick role changes.</p>`;
    return;
  }
  const p = S.players[i];
  const isGK = p.ip_at==='GK';
  const gIP = groupOf(ipCodes(), p.ip_at), gOOP = groupOf(oopCodes(), p.oop_at);
  const rIP = IP[p.ip], rOOP = OOP[p.oop];
  const box = BOX_GROUPS.includes(gIP);
  const sp = sqOf(i);
  let pick = '';
  if(S.squad){
    const ranked = pool().map(q=>({q, v:slotEff(q,i).both})).sort((a,b)=>b.v-a.v);
    if(sp && !pool().includes(sp)) ranked.unshift({q:sp, v:slotEff(sp,i).both});
    pick = `<label class="field"><span>Squad player <em>best fit first</em></span><select id="pidSel"><option value="">Nobody picked</option>${ranked.map(({q,v})=>{
      const k = S.players.findIndex(x=>x.pid===q.id);
      return `<option value="${esc(q.id)}"${q.id===p.pid?' selected':''}>${esc(q.name)}: ${f1(v)}${k>=0 && k!==i ? ` (now ${lab(S.players[k].ip_at)})` : ''}</option>`;
    }).join('')}</select></label>`;
  }
  const nPI = piCount(p);
  const pis = isGK ? '' : `
    <details class="pis" id="piBox"${S.piOpen ? ' open' : ''}>
      <summary>Player instructions${nPI ? ` <span>${nPI} set</span>` : ''}</summary>
      <div class="sub-h">In possession</div>
      <div class="pi-grid">${PI.ip.map(d=>piControl(d,p)).join('')}</div>
      <div class="sub-h">Out of possession</div>
      <div class="pi-grid">${PI.oop.map(d=>piControl(d,p)).join('')}
      ${piv(p,'mtg')===2 ? `<label class="field pi"><span>Player to mark</span><select id="mttSel"><option value="">Not set</option>${SHAPES[S.opp.shape].filter(c=>c!=='GK').map(c=>`<option value="${c}"${p.pi && p.pi.mtt===c?' selected':''}>Their ${lab(c)}</option>`).join('')}</select></label>` : ''}</div>
      ${piv(p,'mtg')===2 && !S.opp.on ? '<p class="small">Turn on the opposition to see them follow their man.</p>' : ''}
      <p class="small"><i class="mvd"></i> moves them on the board. The rest change their decisions on the ball, which a board can't show; Passing Risk and Passing Strategy set which passes count as on. In game, some roles lock some of these.</p>
    </details>`;
  host.innerHTML = `
    <span class="lbl">Player</span>
    <div class="who">
      <div class="badge" style="border-color:var(${CATS.ip[rIP.cat][1]})">${lab(p.ip_at)}</div>
      <div class="who-t">
        ${sp ? `<div class="pname">${savePid(sp.id) && HB && HB.sc && HB.sc.has(savePid(sp.id)) ? `${pLink(savePid(sp.id), sp.name)}` : esc(sp.name)}</div>` : `<input type="text" id="pname" maxlength="20" value="${esc(p.name)}" placeholder="Name this player" aria-label="Player name">`}
        <div>${lab(p.ip_at)} in possession → ${lab(p.oop_at)} out of possession</div>
      </div>
    </div>
    ${pick}
    ${seasonBlock(i)}
    <div class="phase">
      <div class="phase-h"><i style="background:var(--ip)"></i><span class="lbl">In possession</span><span class="sub" style="margin-left:auto">${GROUP_NAME[gIP]}</span></div>
      ${isGK ? '' : `<label class="field"><span>Position</span><select id="ipPos">${posOptions('ip', p.ip_at)}</select></label>`}
      <label class="field"><span>Role</span><select id="ipRole" aria-label="In possession role">${opts(IP_POOL[gIP], IP, p.ip)}</select></label>
      <p class="desc">${esc(rIP.desc)}</p>
      ${catChip('ip', rIP)}
      ${sp ? fitBlock(sp, p.ip, p.ip_at) : ''}
      ${box ? `
      <label class="field"><span>Attacking the box</span><select id="runSel">${RUNS.map(k=>`<option value="${k}"${p.run===k?' selected':''}>${RUN_NAME[k]}</option>`).join('')}</select></label>
      <label class="field"><span>Target area</span><select id="tgtSel">${TARGETS.map(k=>`<option value="${k}"${p.target===k?' selected':''}>${TARGET_NAME[k]}</option>`).join('')}</select></label>` : ''}
    </div>
    <div class="phase">
      <div class="phase-h"><i style="background:var(--oop)"></i><span class="lbl">Out of possession</span><span class="sub" style="margin-left:auto">${GROUP_NAME[gOOP]}</span></div>
      ${isGK ? '' : `<label class="field"><span>Position</span><select id="oopPos">${posOptions('oop', p.oop_at)}</select></label>`}
      <label class="field"><span>Role</span><select id="oopRole" aria-label="Out of possession role">${opts(OOP_POOL[gOOP], OOP, p.oop)}</select></label>
      <p class="desc">${esc(rOOP.desc)}</p>
      ${catChip('oop', rOOP)}
      ${sp ? fitBlock(sp, p.oop, p.oop_at) : ''}
    </div>
    ${pis}`;
  if(!sp) $('#pname').addEventListener('input', e=>{ p.name = e.target.value; renderPitch(); save(); });
  if(S.squad) $('#pidSel').addEventListener('change', e=>{ assignPid(i, e.target.value); changed(true); });
  $('#ipRole').addEventListener('change', e=>{ p.ip = e.target.value; changed(); });
  $('#oopRole').addEventListener('change', e=>{ p.oop = e.target.value; changed(); });
  if(box){
    $('#runSel').addEventListener('change', e=>{ p.run = e.target.value; changed(); });
    $('#tgtSel').addEventListener('change', e=>{ p.target = e.target.value; changed(); });
  }
  if(!isGK){
    $('#ipPos').addEventListener('change', e=>moveTo('ip', i, e.target.value));
    $('#oopPos').addEventListener('change', e=>moveTo('oop', i, e.target.value));
    $('#piBox').addEventListener('toggle', e=>{ S.piOpen = e.target.open; save(); });
    host.querySelectorAll('[data-pi]').forEach(s=>s.addEventListener('change', e=>{
      p.pi = Object.assign({}, p.pi, {[s.dataset.pi]: +e.target.value});
      changed();
    }));
    const mt = $('#mttSel');
    if(mt) mt.addEventListener('change', e=>{ p.pi = Object.assign({}, p.pi, {mtt:e.target.value}); changed(); });
  }
}

/* ================= SQUAD PANEL ================= */
function renderSquad(){
  const sel = $('#teamSel'), list = $('#sqList');
  $('#bestBtn').disabled = !S.squad;
  if(!S.squad){
    sel.hidden = true; list.innerHTML = ''; $('#sqHead').hidden = true;
    $('#sqSub').textContent = '';
    return;
  }
  const none = S.squad.teams.every(t=>!t.players.length);
  sel.hidden = none; $('#sqHead').hidden = none; $('#bestBtn').hidden = none; list.hidden = none;
  if(none){ list.innerHTML = ''; $('#sqSub').textContent = ''; $('#sqAvg').textContent = 'No squad yet.'; return; }
  sel.innerHTML = S.squad.teams.map((t,k)=>`<option value="${k}"${k===S.team?' selected':''}>${esc(t.name)} (${t.players.length})</option>`).join('');
  $('#sqSub').textContent = S.squad.club;
  const i = S.sel;
  $('#sqCol').textContent = i===null ? 'Best place in this tactic' : `At ${lab(S.players[i].ip_at)}`;
  const rows = pool().map(q=>{
    let v, at;
    if(i!==null){ v = slotEff(q,i).both; at = ''; }
    else { let bi = 0; v = -1; S.players.forEach((_,k)=>{ const e = slotEff(q,k).both; if(e>v){ v = e; bi = k; } }); at = lab(S.players[bi].ip_at); }
    const k = S.players.findIndex(x=>x.pid===q.id);
    return {q, v, at, k};
  }).sort((a,b)=>b.v-a.v);
  list.innerHTML = rows.map(r=>`<li><button data-id="${esc(r.q.id)}"${r.k>=0 && r.k===i ? ' aria-current="true"' : ''}>
    <span class="nm">${esc(r.q.name)}</span>${r.k>=0 ? `<span class="xi" title="In your XI">${lab(S.players[r.k].ip_at)}</span>` : '<span></span>'}
    <span class="sc">${r.at ? r.at+' ' : ''}<b class="${effBand(r.v)}">${f1(r.v)}</b></span></button></li>`).join('');
  list.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    const id = b.dataset.id;
    if(S.sel!==null){ assignPid(S.sel, id); changed(true); return; }
    const k = S.players.findIndex(x=>x.pid===id);
    if(k>=0) select(k); else toast('Select a position on the pitch first');
  }));
  const xi = S.players.map((p,k)=>{ const s = sqOf(k); return s ? slotEff(s,k) : null; }).filter(Boolean);
  $('#sqAvg').innerHTML = xi.length ? `Your XI averages <b>${f1(xi.reduce((a,x)=>a+x.ip.eff,0)/xi.length)}</b> in possession and <b>${f1(xi.reduce((a,x)=>a+x.oop.eff,0)/xi.length)}</b> out of possession.` : '';
}

/* ================= CONTROLS ================= */
function insControl(def, val, effVal){
  const box = document.createElement('div'); box.className = 'ins';
  const shown = effVal!==undefined ? effVal : val;
  const tweaked = effVal!==undefined && effVal!==val;
  box.innerHTML = `<div class="ins-row"><b>${esc(def.name)}</b><output class="${shown!==def.n?'changed':''}">${esc(def.o[shown])}${tweaked?' (tweak)':''}</output></div>`;
  const set = k => { S.ins[def.k] = k; if(def.k==='loe') S.ball.oop = Object.assign({}, BALL_AT.oop[k]); changed(); };
  if(def.cat){
    const c = document.createElement('div'); c.className = 'chips sm';
    const other = def.k==='ovl' ? 'unl' : def.k==='unl' ? 'ovl' : null;
    const sides = v => v===1 ? 1 : v===2 ? 2 : v===3 ? 3 : 0;      // 1 left, 2 right, 3 both
    (def.show || def.o.map((_,k)=>k)).forEach(k=>{ const o = def.o[k]; const b = document.createElement('button'); b.className = 'chip'; b.textContent = o; b.setAttribute('aria-pressed', String(k===val));
      if(other && k!==val && (sides(k) & sides(S.ins[other]))){ b.disabled = true; b.title = `Can't ${def.k==='ovl' ? 'overlap' : 'underlap'} on a side that already ${other==='ovl' ? 'overlaps' : 'underlaps'}`; }
      b.addEventListener('click',()=>set(k)); c.appendChild(b); });
    box.appendChild(c);
  } else {
    const steps = document.createElement('div'); steps.className = 'steps';
    (def.show || def.o.map((_,k)=>k)).forEach(k=>{ const o = def.o[k];
      const b = document.createElement('button');
      b.setAttribute('aria-label', `${def.name}: ${o}`); b.title = o;
      b.setAttribute('aria-pressed', String(k===shown));
      if(tweaked && k===shown) b.classList.add('tweaked');
      b.addEventListener('click',()=>set(k));
      steps.appendChild(b);
    });
    box.appendChild(steps);
  }
  return box;
}
const BLOCKS = ['High','Mid','Low'];
const SHOW = [['lanes','Passing lanes'],['free','Free players'],['zones','Zone counts']];
function renderControls(){
  const pr = $('#presets'); pr.innerHTML = '';
  Object.keys(PRESETS).forEach(name=>{
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = name;
    b.setAttribute('aria-pressed', String(S.preset===name));
    b.addEventListener('click',()=>applyPreset(name));
    pr.appendChild(b);
  });
  for(const [id, codes] of [['#ipForm', ipCodes()], ['#oopForm', oopCodes()]]){
    const nm = shapeName(codes);
    const sel = $(id);
    sel.innerHTML = (SHAPES[nm] ? '' : `<option value="">${esc(nm)} (custom)</option>`) + Object.keys(SHAPES).map(f=>`<option value="${esc(f)}">${esc(f)}</option>`).join('');
    sel.value = SHAPES[nm] ? nm : '';
  }

  /* Opposition */
  $('#oppOn').setAttribute('aria-pressed', String(S.opp.on));
  $('#oppOn').textContent = S.opp.on ? 'On' : 'Off';
  $('#oppBody').hidden = !S.opp.on;
  $('#oppShape').innerHTML = Object.keys(SHAPES).map(f=>`<option value="${esc(f)}"${f===S.opp.shape?' selected':''}>${esc(f)}</option>`).join('');
  const blk = $('#oppBlock'); blk.innerHTML = '';
  BLOCKS.forEach((nm,k)=>{ const b = document.createElement('button'); b.textContent = nm; b.setAttribute('aria-selected', String(S.opp.block===k)); b.addEventListener('click',()=>{ S.opp.block = k; changed(true); }); blk.appendChild(b); });
  const sh = $('#oppShow'); sh.innerHTML = '';
  SHOW.forEach(([k,nm])=>{ const b = document.createElement('button'); b.className = 'chip'; b.textContent = nm; b.setAttribute('aria-pressed', String(!!S.opp.show[k])); b.addEventListener('click',()=>{ S.opp.show[k] = !S.opp.show[k]; changed(true); }); sh.appendChild(b); });

  const e = effIns();
  const host = $('#insHost'); host.innerHTML = '<span class="lbl">Team instructions</span>';
  host.appendChild(insControl(MENT, S.ins.ment));
  const seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role','tablist');
  [['ip','In Possession'],['oop','Out of Possession']].forEach(([k,l])=>{
    const b = document.createElement('button'); b.textContent = l; b.setAttribute('role','tab');
    b.setAttribute('aria-selected', String(S.insTab===k));
    b.addEventListener('click',()=>{ S.insTab = k; renderControls(); });
    seg.appendChild(b);
  });
  host.appendChild(seg);
  INS[S.insTab].forEach(d=>{
    if(d.sec){ const h = document.createElement('div'); h.className = 'sub-h'; h.textContent = d.sec; host.appendChild(h); return; }
    host.appendChild(insControl(d, S.ins[d.k], e[d.k]));
  });

  const tw = $('#tweaks'); tw.innerHTML = '';
  TWEAKS.forEach(t=>{
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = t.name;
    b.setAttribute('aria-pressed', String(!!S.tweaks[t.k]));
    b.addEventListener('click',()=>{ S.tweaks[t.k] = !S.tweaks[t.k]; changed(true); });
    tw.appendChild(b);
  });
}

/* ================= READ-OUTS ================= */
function band(v){ return v<40 ? 'Low' : v<70 ? 'Medium' : 'High'; }
function renderReadouts(){
  const e = effIns();
  const ic = ipCodes(), oc = oopCodes();
  const IP1 = phasePositions('ip',1), IPF = phasePositions('ip',2), OOP1 = phasePositions('oop',1);
  const rows = S.players.map((p,i)=>({p, i, rIP:IP[p.ip], rOOP:OOP[p.oop], gIP:groupOf(ic,p.ip_at), gOOP:groupOf(oc,p.oop_at),
    ip:IP1[i].pos, ipF:IPF[i].pos, oop:OOP1[i].pos}));
  const outfield = rows.filter(r=>r.gIP!=='GK');
  const travel = outfield.reduce((a,r)=>a+Math.hypot(r.ip.x-r.oop.x, r.ip.y-r.oop.y),0);

  let inten = 18 + [22,10,2][e.loe] + (e.line-2)*5 + e.trig*5 + [12,0,-4][e.dtr] + (e.tempo-2)*3
    + (e.sgk ? 3 : 0) + (e.trap!==1 ? 2 : 0) + (e.tack!==1 ? 2 : 0) + (e.dlb!==1 ? 2 : 0) + (e.atr===0 ? 3 : 0)
    + rows.filter(r=>r.rOOP.cat==='press').length*3 + rows.filter(r=>r.rIP.cat==='run').length*1.5
    - rows.filter(r=>r.rOOP.cat==='outlet').length*1.5 + travel*14
    + rows.filter(r=>piv(r.p,'tpr')===2).length*1.5 + rows.filter(r=>piv(r.p,'fwd')===2).length - rows.filter(r=>piv(r.p,'tpr')===0).length;
  inten = clamp(Math.round(inten),0,100);

  const norm = g => g==='WCB' ? 'DC' : g;
  const shifts = rows.filter(r=>norm(r.gIP)!==norm(r.gOOP)).length;
  const specIP = rows.filter(r=>!r.rIP.base).length, specOOP = rows.filter(r=>!r.rOOP.base).length;
  const insChanged = ALL_INS.filter(d=>S.ins[d.k]!==d.n).length;
  const boxSet = rows.filter(r=>BOX_GROUPS.includes(r.gIP) && (r.p.run||r.p.target)).length;
  const custom = (SHAPES[shapeName(ic)] ? 0 : 1) + (SHAPES[shapeName(oc)] ? 0 : 1);
  const pis = rows.reduce((a,r)=>a+piCount(r.p),0);
  let comp = 10 + shifts*6 + specIP*2.2 + specOOP*2.2 + insChanged*1.8 + boxSet*2 + custom*3 + pis*.8;
  comp = clamp(Math.round(comp),0,100);

  const g = (name, v, hint) => `<div class="gauge"><div class="gauge-row"><b>${name}</b><span>${band(v)}</span></div><div class="segs" aria-label="${name}: ${band(v)}">${Array.from({length:10},(_,k)=>`<i class="${k < Math.round(v/10) ? 'on':''}"></i>`).join('')}</div><p class="small">${hint}</p></div>`;
  $('#gauges').innerHTML =
    g('Intensity', inten, 'How physically demanding the tactic is.') +
    g('Complexity', comp, `How mentally demanding it is. ${shifts} player${shifts===1?'':'s'} change position between phases.`);

  const out = [];
  const name = r => nameOr(r.i);
  const left = outfield.some(r=>r.ipF.x<.17), right = outfield.some(r=>r.ipF.x>.83);
  if(!left)  out.push(['warn','Nobody holds the left touchline in the final third. Attacks may get crowded centrally.']);
  if(!right) out.push(['warn','Nobody holds the right touchline in the final third. Attacks may get crowded centrally.']);
  const rest = outfield.filter(r=>r.ip.y>=.60).length;
  if(rest<3) out.push(['warn',`Only ${rest} outfield player${rest===1?'':'s'} stay behind the ball in possession. Losing it will leave you exposed.`]);
  const backOOP = outfield.filter(r=>GRID[r.p.oop_at][1]>=.72).length;
  if(backOOP<3) out.push(['warn',`Only ${backOOP} player${backOOP===1?'':'s'} in the defensive line out of possession.`]);
  const outlets = rows.filter(r=>r.rOOP.cat==='outlet').length;
  if(S.ins.loe===2 && outlets===0) out.push(['warn','Low Block with no counter outlet. When you win the ball there is nobody high to find.']);
  if(outlets>=3) out.push(['warn',`${outlets} counter outlets leave the block short of defenders.`]);
  if(S.ins.loe===0 && !rows.some(r=>r.p.oop==='sk')) out.push(['info','A High Press leaves space behind the line. A Sweeper Keeper helps cover it.']);
  if(S.ins.loe===0 && S.ins.line<=1) out.push(['warn','High Press with a low defensive line opens a gap between midfield and defence.']);
  if(S.ins.loe===2 && S.ins.line>=3) out.push(['warn','Low Block with a high defensive line squeezes the block into very little space.']);
  if(S.ins.loe===2 && S.ins.dtr===0) out.push(['info','Counter-Press asks players to win the ball back high, while a Low Block asks them to drop. Expect mixed behaviour.']);
  if(S.ins.dir>=3 && S.ins.pat===2) out.push(['info','More direct passing and Work Ball Into Box pull in opposite directions.']);
  if(S.ins.bus===0 && S.players.some(p=>p.ip==='nngk')) out.push(['info','Play Through Press with a No-Nonsense Goalkeeper. The keeper will still go long.']);
  if(rows.some(r=>r.p.ip==='f9') && !rows.some(r=>['ss','chm','if','wf','b2b','acb'].includes(r.p.ip) || (BOX_GROUPS.includes(r.gIP) && r.p.run)))
    out.push(['info','A False Nine drops deep to open space, but nobody is set to run into it.']);
  const pm = rows.filter(r=>['dlp','mpm','ap','pmw','pmwb','b2bp','fr'].includes(r.p.ip)).length;
  if(pm>=4) out.push(['info',`${pm} playmaking roles all want the ball. Play may slow down.`]);
  const seen = {};
  rows.filter(r=>BOX_GROUPS.includes(r.gIP) && r.p.run && r.p.target).forEach(r=>{ const key = r.p.run+'|'+r.p.target; (seen[key] = seen[key] || []).push(name(r)); });
  Object.entries(seen).forEach(([key,names])=>{
    if(names.length>1){ const [run,t] = key.split('|'); out.push(['warn',`${names.join(' and ')} make the same run to the ${TARGET_NAME[t].toLowerCase()} (${RUN_NAME[run].toLowerCase()}). They will crowd the same space.`]); }
  });
  /* Player instructions that work against the role */
  rows.forEach(r=>{
    if(['ifb','iwb','iw','pmw','if'].includes(r.p.ip) && piv(r.p,'awd')===2) out.push(['info',`${name(r)} is told to Stay Wider as a${/^[aeiou]/i.test(r.rIP.name)?'n':''} ${r.rIP.name}, a role that moves inside. The two pull against each other.`]);
    if(['w','wb','awb','wf'].includes(r.p.ip) && piv(r.p,'awd')===1) out.push(['info',`${name(r)} is told to Sit Narrower as a ${r.rIP.name}, a role built on width.`]);
    if(piv(r.p,'mtg')===2 && !(r.p.pi && r.p.pi.mtt)) out.push(['info',`${name(r)} is set to Mark Specific but has nobody to mark. Pick a player in their instructions.`]);
    if(r.rOOP.cat==='outlet' && piv(r.p,'tpr')===2) out.push(['info',`${name(r)} is a counter outlet but told to Trigger Press More Often, so they won't stay high.`]);
  });
  /* Squad */
  if(S.squad && pool().length){
    const empty = S.players.filter(p=>!sqById(p.pid)).length;
    if(empty) out.push(['info',`${empty} position${empty===1?' has':'s have'} no squad player picked.`]);
    const poor = [];
    rows.forEach(r=>{
      const sp = sqById(r.p.pid); if(!sp) return;
      const a = sp.pos[famKey(r.p.ip_at)], b = sp.pos[famKey(r.p.oop_at)];
      if(a<=9) poor.push([a, `${sp.short} is at ${lab(r.p.ip_at)} in possession with a position rating of ${a}/20.`]);
      if(b<=9 && r.p.oop_at!==r.p.ip_at) poor.push([b, `${sp.short} is at ${lab(r.p.oop_at)} out of possession with a position rating of ${b}/20.`]);
    });
    poor.sort((a,b)=>a[0]-b[0]).slice(0,4).forEach(([,t])=>out.push(['warn', t+' Expect poor decisions and positioning there.']));
  }
  if(!out.length) out.push(['good','No structural problems found in either phase.']);
  $('#checks').innerHTML = out.map(([c,t])=>`<li class="${c}">${esc(t)}</li>`).join('');
}

/* ================= SAVE READER =================
   Reads an FM27 save (.fm): a container of zstd-compressed sections with an index at the end of the file.
   Only the sections needed are unpacked: tactics_man (tactics and match-day selection), game_db (names, clubs)
   and player_stats (season figures). The file itself is read in slices, never all at once. */
const SAVE_IP_ROLES = {32:'Goalkeeper',33:'Centre-Back',34:'Full-Back',35:'Wing-Back',36:'Defensive Midfielder',37:'Central Midfielder',
  38:'Wide Midfielder',39:'Winger',41:'Attacking Midfielder',42:'Deep-Lying Forward',43:'Centre Forward',44:'Ball-Playing Goalkeeper',
  46:'Advanced Centre-Back',47:'Deep-Lying Playmaker',48:'Box-To-Box Midfielder',49:'Advanced Playmaker',50:'Target Forward',51:'Poacher',
  56:'Ball-Playing Centre-Back',59:'Inside Forward',61:'No-Nonsense Centre-Back',63:'Channel Forward',64:'Free Role',67:'Half Back',
  70:'Advanced Wing-Back',72:'False Nine',73:'Second Striker',75:'Playmaking Winger',76:'Inside Wing-Back',77:'Wide Forward',
  78:'Box-To-Box Playmaker',80:'Wide Central Midfielder',81:'Inside Winger',83:'Wide Centre-Back',84:'Inside Full-Back',
  85:'No-Nonsense Goalkeeper',86:'Overlapping Centre-Back',87:'Playmaking Wing-Back',88:'Channel Midfielder',89:'Midfield Playmaker'};
const SAVE_OOP_ROLES = {32:'Goalkeeper',33:'Sweeper Keeper',34:'Line-Holding Goalkeeper',35:'Centre-Back',36:'Stopping Centre-Back',
  37:'Covering Centre-Back',38:'Wide Centre-Back',39:'Stopping Wide Centre-Back',40:'Covering Wide Centre-Back',41:'Full-Back',
  42:'Pressing Full-Back',43:'Holding Full-Back',44:'Wing-Back',45:'Pressing Wing-Back',46:'Holding Wing-Back',47:'Defensive Midfielder',
  48:'Dropping Defensive Midfielder',49:'Pressing Defensive Midfielder',50:'Screening Defensive Midfielder',51:'Wide Covering Defensive Midfielder',
  52:'Central Midfielder',59:'Pressing Central Midfielder',60:'Screening Central Midfielder',61:'Wide Covering Central Midfielder',
  62:'Attacking Midfielder',63:'Tracking Attacking Midfielder',64:'Central Outlet Attacking Midfielder',65:'Splitting Outlet Attacking Midfielder',
  67:'Wide Midfielder',68:'Tracking Wide Midfielder',69:'Wide Outlet Wide Midfielder',70:'Winger',71:'Tracking Winger',72:'Inside Outlet Winger',
  73:'Wide Outlet Winger',74:'Centre Forward',75:'Tracking Centre Forward',76:'Central Outlet Centre Forward',77:'Splitting Outlet Centre Forward'};

const SV_FMF = [0x02,0x01,0x66,0x6d,0x66,0x2e];
function svFind(u8, sig, from, to){ const end = (to ?? u8.length) - sig.length; outer: for(let i=from; i<=end; i++){ for(let k=0;k<sig.length;k++) if(u8[i+k]!==sig[k]) continue outer; return i; } return -1; }
function svFindLast(u8, sig){ outer: for(let i=u8.length-sig.length; i>=0; i--){ for(let k=0;k<sig.length;k++) if(u8[i+k]!==sig[k]) continue outer; return i; } return -1; }
const u32 = (b,o) => (b[o] | b[o+1]<<8 | b[o+2]<<16) + b[o+3]*16777216;
const u16 = (b,o) => b[o] | b[o+1]<<8;
const u64 = (b,o) => u32(b,o) + u32(b,o+4)*4294967296;

async function readSlice(file, start, len){
  if(file.slice) return new Uint8Array(await file.slice(start, start+len).arrayBuffer());
  return file.read(start, len);                                     // Node test shim
}
async function saveIndex(file, zstd){
  const size = file.size, tailLen = Math.min(size, 4*1024*1024);
  const tail = await readSlice(file, size-tailLen, tailLen);
  const h = svFindLast(tail, SV_FMF);
  if(h < 0) throw new Error('This isn\'t an FM27 save file.');
  const ix = zstd.decompress(tail.subarray(h+9));
  const dec = new TextDecoder();
  const ents = {};
  for(let i=0; i<ix.length-20; i++){
    const n = u32(ix,i);
    if(n<1 || n>64 || i+4+n+8 > ix.length) continue;
    let ok = true; for(let k=0;k<n;k++){ const c = ix[i+4+k]; if(c<32||c>126){ ok=false; break; } }
    if(!ok) continue;
    const j = i+4+n;
    if(u32(ix,j)!==4 || ix[j+4]!==0x2e) continue;
    const ext = dec.decode(ix.subarray(j+4, j+8));
    const name = dec.decode(ix.subarray(i+4, i+4+n)) + ext;
    ents[name] = {off:u64(ix,j+8), cs:u64(ix,j+16), us:u64(ix,j+24)};
    i = j+31;
  }
  if(!ents['tactics_man.dat']) throw new Error('This save doesn\'t have the sections expected from FM27.');
  return ents;
}
async function saveSection(file, zstd, ents, name){
  const e = ents[name]; if(!e) throw new Error(`The save has no ${name} section.`);
  const raw = await readSlice(file, 26+e.off, e.cs);
  return zstd.decompress(raw);
}

/* ---- tactics ---- */
const POS_BITS = ['GK','SW','DR','DL','DC','WBR','WBL','DM','MR','ML','MC','AMR','AML','AMC','ST'];
function savePos(b, o){
  const v = b[o] | b[o+1]<<8, q = b[o+2];
  let base = null; for(let i=0;i<15;i++) if(v>>i & 1){ base = POS_BITS[i]; break; }
  if(!base) return null;
  const side = q===0x20 ? 'R' : q===0x10 ? 'L' : '';
  if(base==='SW') base = 'DC';
  if(base==='DC'||base==='DM'||base==='MC') return side ? base[0]+base[1]+side : base;     // DCR, DML, MCR...
  if(base==='AMC') return side ? 'AMC'+side : 'AMC';
  if(base==='ST') return side ? 'STC'+side : 'STC';
  return base;
}
function roleBits(b, o){
  const out = [];
  for(let k=0;k<12;k++){ const x = b[o+k]; if(!x) continue; for(let i=0;i<8;i++) if(x>>i & 1){ const bit = k*8+i; if(bit<53 || bit>55) out.push(bit); } }
  return out;
}
/* A slot entry: 44 00 02 | pos(5) | 01 xx | a(u32) | u64 | a × 24-byte instruction blocks | role field (and link byte out of possession) */
function slotEntry(b, o){
  if(b[o]!==0x44 || b[o+1]!==0 || b[o+2]!==2 || b[o+8]!==1) return null;
  const pos = savePos(b, o+3); if(!pos) return null;
  const a = u32(b, o+10); if(a>40) return null;
  for(let i=0;i<a;i++){ const p = o+22+24*i; if(b[p]!==2||b[p+1]!==2||b[p+2]!==2) return null; }
  const f = o+22+24*a-8;
  /* m: lowest set bit of the u64 after the count. It differs between the two phases at a position, which tells an
     in-possession player setting from an out-of-possession one. */
  let m = -1; for(let k=0;k<8 && m<0;k++){ const x = b[o+14+k]; if(x) for(let i=0;i<8;i++) if(x>>i & 1){ m = k*8+i; break; } }
  /* player instructions: 8 bytes of flags three bytes into the last (active role's) block, one bit per option,
     numbered as in the game's own list of player instructions (1 Pass Shorter ... 42 Attack Back Zone) */
  const pi = []; if(a>0){ const q = o+22+24*(a-1)+3; for(let k=0;k<8;k++){ const x = b[q+k]; if(x) for(let j=0;j<8;j++) if(x>>j & 1) pi.push(k*8+j); } }
  return {o, pos, raw:b[o+3]|b[o+4]<<8|b[o+5]<<16, active:b[o+9]===1, a, m, roles:roleBits(b, f), pi, fieldEnd:f+12};
}
/* team instruction flag bit -> option, as [instruction, [[bit, option index]...], default index]; option indexes follow
   the board's instruction lists */
const TI_BITS = [
  ['dir',[[4,0],[3,1],[2,3],[1,4]],2], ['tempo',[[49,0],[48,1],[47,3],[46,4]],2], ['width',[[53,0],[52,1],[51,3],[50,4]],2],
  ['atr',[[54,0],[55,2]],1], ['cf',[[20,0],[19,2]],1], ['sp',[[18,1]],0], ['pat',[[9,0],[17,2]],1], ['sfd',[[16,0],[15,2]],1],
  ['cross',[[12,1],[10,2],[11,3]],0], ['drib',[[14,0],[13,2]],1], ['prog',[[21,1],[23,2],[22,3],[24,4]],0],
  ['recep',[[6,0],[5,2]],1], ['bus',[[7,0],[8,2]],1], ['gkick',[[44,0],[45,2]],1], ['gks',[[43,0],[42,2]],1],
  ['gkt',[[35,1],[36,2],[37,3],[39,4],[40,5],[38,6]],0],
  ['loe',[[61,0],[62,1],[63,2]],1], ['line',[[59,0],[58,1],[57,3],[56,4]],2], ['dlb',[[77,0],[76,2]],1],
  ['trig',[[68,0],[67,1],[66,3],[65,4]],2], ['dtr',[[70,0],[71,2]],1], ['tack',[[73,0],[72,2]],1], ['sgk',[[69,1]],0],
  ['trap',[[80,0],[81,2]],1], ['xeng',[[83,0],[82,2]],1],
  /* Time Wasting: More Often and Standard each have a flag and Less Often has none (a new tactic starts on Standard).
     Overlap and Underlap: Both Flanks, Left, Right in turn. (Tests 19 and 20.) */
  ['tw',[[78,2],[79,1]],0], ['ovl',[[26,1],[27,2],[25,3]],0], ['unl',[[29,1],[30,2],[28,3]],0],
];
function saveTactics(tm){
  const dec = new TextDecoder();
  /* match-day selection: 20 player IDs after the header's name, in slot order of the active tactic (unpicked = ff ff ff ff) */
  const H = tmHeader(tm);
  const best = H ? H.best : [];
  const tactics = [], seen = new Set();
  for(let i=0;i<tm.length-30;i++){
    if(tm[i]!==0x44||tm[i+1]!==0||tm[i+2]!==2) continue;
    const e0 = slotEntry(tm, i); if(!e0 || e0.pos!=='GK') continue;
    /* 22 consecutive entries make a tactic */
    const ents = [e0]; let p = i;
    while(ents.length<22){
      const prev = ents[ents.length-1];
      const next = prev.fieldEnd + (ents.length%2===0 ? 1 : 0);   // out-of-possession entries end with a link byte
      const e = slotEntry(tm, next); if(!e) break;
      ents.push(e); p = next;
    }
    if(ents.length<22){ continue; }
    /* the name sits shortly before the first entry */
    /* name: [u32 length][text] followed by 12 zero bytes, a little before the first slot entry */
    let name = '';
    for(let k=i-4; k>Math.max(0,i-600); k--){
      const n = u32(tm,k); if(n<1||n>80||k+4+n+12>i) continue;
      let ok = true; for(let j=0;j<n;j++){ if(tm[k+4+j]<32){ ok=false; break; } }
      for(let j=0;j<12 && ok;j++) if(tm[k+4+n+j]!==0) ok = false;
      if(ok){ name = dec.decode(tm.subarray(k+4,k+4+n)); break; }
    }
    if(ents.every(e=>e.a===0)){ i = ents[21].fieldEnd; continue; }      // built-in formation templates carry no instructions
    const links = []; for(let k=0;k<11;k++) links.push(tm[ents[2*k+1].fieldEnd]);
    const slots = [];
    for(let k=0;k<11;k++){
      const ip = ents[2*k], oop = ents[2*links[k]+1];
      if(!oop) { slots.length = 0; break; }
      slots.push({ip_at:ip.pos, ip_bit:ip.roles[0], ip_m:ip.m, oop_at:oop.pos, oop_bit:oop.roles[0], oop_m:oop.m, ip_pi:ip.pi, oop_pi:oop.pi});
    }
    if(slots.length!==11) continue;
    /* player-specific settings: [player ID][count] then entries, after the 22 slot entries */
    const overrides = [];
    const endOfSlots = ents[21].fieldEnd+1;
    const stop = Math.min(tm.length, endOfSlots + 60000);
    for(let k=endOfSlots; k<stop-8; k++){
      if(tm[k]!==0x44||tm[k+1]!==0||tm[k+2]!==2) continue;
      if(slotEntry(tm,k) && slotEntry(tm,k).pos==='GK' && k>endOfSlots+50){ break; }   // next tactic
      const e = slotEntry(tm,k); if(!e) continue;
      const cnt = u32(tm,k-4), pid = u32(tm,k-8);
      if(cnt>=1 && cnt<=12 && pid>0 && pid<0x1000000){
        let q = k;
        for(let n=0;n<cnt;n++){ const x = slotEntry(tm,q); if(!x) break; overrides.push({pid, pos:x.pos, active:x.active, m:x.m, bit:x.roles[0], pi:x.pi}); q = x.fieldEnd; }
      }
    }
    /* Team instructions: an 18-byte block shortly before the first slot entry, 04 0? [mentality 1-7] 07 02 03 then 12
       bytes of flags, one bit per chosen option (Standard/Balanced set none). Bits were matched to options with eight
       test tactics (FMAssist Tests 16-20). */
    let ins = null, q = -1;
    for(let k=i-30; k>=Math.max(0, i-400); k--){ if(tm[k]===4 && tm[k+3]===7 && tm[k+4]===2 && tm[k+5]===3 && tm[k+18]===0xff){ q = k; break; } }
    if(q>=0 && (tm[q+1]===1 || tm[q+1]===2) && tm[q+2]>=1 && tm[q+2]<=7){
      const bit = b => tm[q+6+(b>>3)]>>(b&7) & 1, ti = {};
      for(const [k, opts, dflt] of TI_BITS){ ti[k] = dflt; for(const [b, v] of opts) if(bit(b)){ ti[k] = v; break; } }
      ins = {ment: tm[q+2]-1, ti};
    }
    const key = name + '|' + slots.map(s=>s.ip_at+s.ip_bit+s.oop_at+s.oop_bit).join() + '|' + JSON.stringify(ins);   // copies with different instructions are kept
    tactics.push({name, slots, overrides, ins, first: tactics.length===0, dup: seen.has(key)});
    seen.add(key);
    i = endOfSlots;
  }
  return {best, tactics};
}

/* ---- people and names (game_db) ---- */
function findNameTables(g){
  /* three tables back to back (first names, surnames, common names): u32 count, then [u32 id][u32 len][utf8] with ids 0,1,2... */
  const ok = (o) => { let p = o; for(let id=0; id<40; id++){ if(u32(g,p)!==id) return false; const l = u32(g,p+4); if(l>80) return false; p += 8+l; } return true; };
  for(let i=4; i<g.length-64; i++){
    if(g[i]!==0||g[i+1]!==0||g[i+2]!==0||g[i+3]!==0||g[i+5]!==0||g[i+6]!==0||g[i+7]!==0) continue;
    const n = u32(g,i-4); if(n<50000 || n>3000000) continue;
    if(!ok(i)) continue;
    /* walk to the end of this table and check the next one starts right after */
    let p = i; for(let id=0; id<n; id++){ p += 8 + u32(g,p+4); }
    const n2 = u32(g,p); if(n2<50000 || n2>3000000 || !ok(p+4)) continue;
    let p2 = p+4; for(let id=0; id<n2; id++){ p2 += 8 + u32(g,p2+4); }
    const n3 = u32(g,p2); if(n3<1000 || n3>3000000 || !ok(p2+4)) continue;
    return [i-4, p, p2];
  }
  throw new Error('Couldn\'t find the name tables in this save.');
}
function readNames(g, tableStart, wanted){
  /* only decode the ids we need */
  const dec = new TextDecoder(), out = new Map();
  const n = u32(g,tableStart); let p = tableStart+4;
  for(let id=0; id<n; id++){ const l = u32(g,p+4); if(wanted.has(id)) out.set(id, dec.decode(g.subarray(p+8,p+8+l))); p += 8+l; }
  return out;
}
const MARK = [0x01,0x00,0x6c,0x07,0x01,0x00,0x6c,0x07];
/* Where every person record (01 00 6c 07) starts, found once with the browser's own byte search and shared by the
   readers below, instead of each one stepping through the whole database byte by byte. */
const PERSON_IDX = new WeakMap();
function personRecs(g){
  let r = PERSON_IDX.get(g); if(r) return r;
  const out = []; let p = 0;
  while((p = g.indexOf(0x6c, p))!==-1){ if(p>=2 && g[p+1]===0x07 && g[p-1]===0 && g[p-2]===0x01) out.push(p-2); p++; }
  r = Int32Array.from(out); PERSON_IDX.set(g, r); return r;
}
function clubPeople(g, club){
  /* Records start 01 00 6c 07 ?? [person id][u32]. Any record carrying the club id there marks a person at the club;
     their names come from whichever of their records has the name block (some records, such as contracts, don't). */
  const ids = new Set();
  const c0 = club & 255, c1 = club>>8 & 255, c2 = club>>16 & 255, c3 = club>>>24;
  const recs = personRecs(g);
  for(let r=0; r<recs.length; r++){ const i = recs[r]; if(i>=g.length-13) break;
    if(g[i+9]===c0 && g[i+10]===c1 && g[i+11]===c2 && g[i+12]===c3) ids.add(u32(g,i+5));
  }
  const out = new Map();
  for(let r=0; r<recs.length && out.size<ids.size; r++){ const i = recs[r]; if(i>=g.length-420) break;
    const pid = u32(g,i+5); if(!ids.has(pid) || out.has(pid)) continue;
    const k = svFind(g, MARK, i+13, i+420); if(k<0) continue;
    const q = k+8+8+4+9, first = u32(g,q), sur = u32(g,q+5);
    if(!first || !sur || g[q+4]!==0) continue;
    out.set(pid, {pid, first, sur, common:u32(g,q+10)});
  }
  return out;
}
/* The tactics section opens with the club the tactics belong to, just before the match-day squad:
   ... [club id] 09 03 [04 00 00 00] 'Best'  (a later block for another team reads [club id] 01 00 00 00 03 ...). */
/* The tactics header: [club u32] 09 03 [name length u32][name][20 match-day player IDs]. The name is 'Best' in some
   saves and empty in others (both seen), so it isn't relied on. */
function tmHeader(tm){
  for(let i=4;i<Math.min(tm.length-100, 4096);i++){
    if(tm[i]!==0x09 || tm[i+1]!==0x03) continue;
    const len = u32(tm,i+2); if(len>64) continue;
    let ok = true; for(let k=0;k<len;k++){ const x = tm[i+6+k]; if(x<0x20 || x>0x7e){ ok = false; break; } }
    if(!ok) continue;
    const at = i+6+len, best = [];
    for(let k=0;k<20;k++){ const v = u32(tm,at+4*k); if(v!==0xffffffff && v>=0x1000000){ ok = false; break; } best.push(v===0xffffffff ? 0 : v); }
    if(!ok) continue;
    const club = u32(tm,i-4);
    return {club: club>0 && club<200000 ? club : null, best};
  }
  return null;
}
function headerClub(tm){
  const H = tmHeader(tm); if(H && H.club!==null) return H.club;
  for(let i=10;i<Math.min(tm.length-4, 4096);i++){
    if(tm[i]!==0x42||tm[i+1]!==0x65||tm[i+2]!==0x73||tm[i+3]!==0x74||u32(tm,i-4)!==4||tm[i-5]!==0x03) continue;
    const c = tm[i-6]===0x09 ? u32(tm,i-10) : (u32(tm,i-9)===1 && i>=13 ? u32(tm,i-13) : 0);
    return c>0 && c<200000 ? c : null;
  }
  return null;
}
/* The club is the one most of the match-day squad are registered to, read from their stats records: 01 [player id][club id] */
function statsClub(ps, best){
  const want = new Set(best), votes = new Map();
  for(let i=1; i<ps.length-8 && want.size; i++){
    if(ps[i-1]!==1) continue;
    const pid = u32(ps,i); if(!want.has(pid)) continue;
    const c = u32(ps,i+4); votes.set(c, (votes.get(c)||0)+1); want.delete(pid);
  }
  let best_ = null, n = 0; votes.forEach((v,c)=>{ if(v>n){ n = v; best_ = c; } });
  return n>=3 ? best_ : null;
}

/* ---- season stats (player_stats) ----
   Per player: [form ratings][01][player id][club]... then 8 blocks (about 155 bytes, each starting 01 07).
   Blocks 1..m are this season's competitions; a later block holds the season total, which equals their sum. */
function seasonStats(ps, pids){
  const want = pids ? new Set(pids) : null, out = new Map();
  for(let i=1; i<ps.length-1500; i++){
    if(ps[i-1]!==1) continue;
    /* the first block starts 20 bytes after the id, or 21 for some players */
    const b0 = ps[i+20]===1 && ps[i+21]===7 ? i+20 : ps[i+21]===1 && ps[i+22]===7 && ps[i+20]===0 ? i+21 : -1;
    if(b0<0) continue;
    const pid = u32(ps,i); if((want && !want.has(pid)) || out.has(pid)) continue;
    const blocks = [b0]; let p = b0+155;
    for(let k=1;k<8;k++){
      let b = -1; for(let d=0; d<8; d++){ if(ps[p+d]===1 && ps[p+d+1]===7){ b = p+d; break; } }
      if(b<0) break; blocks.push(b); p = b+155;
    }
    if(blocks.length<3) continue;
    /* fields checked against the game's stats screens: player of the match +14, yellow cards +16, passes attempted
       +27 and completed +29, tackles won +33, dribbles +39, fouls +41, fouled +43, shots +45, shots on target +47 */
    const blk = b => ({rating10:u16(ps,b+2), mins:u16(ps,b+4), starts:ps[b+6], subs:ps[b+7], rated:ps[b+8], goals:ps[b+9], assists:ps[b+10], xg:u16(ps,b+91)/100, xa:u16(ps,b+93)/100,
      pom:ps[b+14], yel:ps[b+16], passA:u16(ps,b+27), passC:u16(ps,b+29), tklW:u16(ps,b+33), drb:u16(ps,b+39), fouls:u16(ps,b+41), fouled:u16(ps,b+43), shots:u16(ps,b+45), sot:u16(ps,b+47),
      tklA:u16(ps,b+31), hdrW:u16(ps,b+37), kp:u16(ps,b+73), ktk:u16(ps,b+75), khd:u16(ps,b+77), int:u16(ps,b+79), blk:u16(ps,b+83), clr:u16(ps,b+95), prog:u16(ps,b+119)});
    const B = blocks.map(blk);
    const F = ['starts','subs','goals','assists'];
    /* usually block 0 is recent form and the competitions start at block 1; some players have no form block */
    let t = null;
    search: for(const start of [1, 0]){
      for(let k=start+1; k<B.length; k++){
        const acc = {starts:0, subs:0, goals:0, assists:0};
        for(let m=start; m<k; m++){
          F.forEach(f=>acc[f]+=B[m][f]);
          if(B[k].starts+B[k].subs>0 && F.every(f=>B[k][f]===acc[f])){ t = B[k]; break search; }
        }
      }
    }
    if(!t) continue;
    out.set(pid, {hc:u32(ps,i+4), apps:t.starts, subs:t.subs, mins:t.mins, goals:t.goals, assists:t.assists, xg:t.xg, xa:t.xa,
      avg: t.rated ? t.rating10/10/t.rated : null,
      ext:[t.shots, t.sot, t.passA, t.passC, t.tklW, t.drb, t.fouls, t.pom, t.yel, t.tklA, t.hdrW, t.kp, t.ktk, t.khd, t.int, t.blk, t.clr, t.prog]});
  }
  return out;
}

/* ---- fixtures and results (fix_man) ----
   Each match: [01 1f][match id][home goals] ff ff ff [away goals] ff ff ff [12 bytes][goal count][16 bytes per goal]
   then 1f [competition][u32] 02 [flags] 00 [home club] ff 00 00 [away club] ff 00 [day-of-year+time][year] [date] ff [season].
   A goal: [scorer][assister][u32][side: 0 home, 1 away][u8][minute][u8]. Unplayed matches have match id ffffffff. */
function saveFixtures(fx){
  const out = [];
  for(let s=30; s<fx.length-40; s++){
    if(fx[s]!==0x1f || fx[s+9]!==2 || fx[s+11]!==0 || fx[s+16]!==0xff || fx[s+17]!==0 || fx[s+18]!==0 || fx[s+23]!==0xff || fx[s+24]!==0 || fx[s+33]!==0xff) continue;
    const yr = u16(fx,s+27), season = u16(fx,s+34);
    if(yr<1900 || yr>2300 || season<1900 || season>2300) continue;
    const f = {comp:u32(fx,s+1), home:u32(fx,s+12), away:u32(fx,s+19), day:u16(fx,s+25) & 0x1ff, yr, season, played:false, hg:0, ag:0, goals:[]};
    for(let n=0; n<40; n++){
      const p = s-30-16*n; if(p<0) break;
      if(fx[p]===1 && fx[p+1]===0x1f && u32(fx,s-4-16*n)===n){
        if(u32(fx,p+2)!==0xffffffff){
          f.played = true; f.hg = fx[p+6]; f.ag = fx[p+10];
          for(let k=0;k<n;k++){ const q = s-16*n+16*k; f.goals.push([fx[q+14], fx[q+12], u32(fx,q), u32(fx,q+4)]); }
          f.mid = u32(fx,p+2);
        }
        break;
      }
    }
    out.push(f); s += 35;
  }
  return out;
}
/* ---- competition names (from the stored match reports in match_stats_cfg) ----
   'pks_' packs: [u32 count] then count × [match id][offset][size]; each report is a zstd frame whose header holds the
   competition's long and short names. */
function matchReports(ms){
  const map = new Map();
  for(let p=0; p<ms.length-20; p++){
    if(ms[p]!==0x70||ms[p+1]!==0x6b||ms[p+2]!==0x73||ms[p+3]!==0x5f) continue;
    const n = u32(ms,p+11); if(n<1 || n>200000) continue;
    const q = p+15, base = q+12*n+13;
    for(let k=0;k<n;k++) map.set(u32(ms,q+12*k), [base+u32(ms,q+12*k+4), u32(ms,q+12*k+8)]);
    p = base;
  }
  return map;
}
function readPair(b, o, dec){
  const L = u32(b,o); if(L<2 || L>96 || o+4+L+4>b.length) return null;
  for(let k=0;k<L;k++) if(b[o+4+k]<0x20) return null;
  const L2 = u32(b,o+4+L); if(L2<1 || L2>96 || o+8+L+L2>b.length) return null;
  for(let k=0;k<L2;k++) if(b[o+8+L+k]<0x20) return null;
  return [dec.decode(b.subarray(o+4,o+4+L)), dec.decode(b.subarray(o+8+L,o+8+L+L2)), o+8+L+L2];
}
/* Player names from the match reports (used for players whose database record the reader can't place):
   0b 02 [person id] 02 [u32] 02 ff ff ff ff [first name][surname] */
function reportNames(ms, reports, fixtures, zstd, want){
  const dec = new TextDecoder(), out = new Map();
  for(const f of fixtures){
    if(!f.played || !reports.has(f.mid)) continue;
    const [st, sz] = reports.get(f.mid);
    let m; try{ m = zstd.decompress(ms.subarray(st, st+sz)); }catch(e){ continue; }
    for(let i=0; i<m.length-24; i++){
      if(m[i]!==0x0b||m[i+1]!==2||m[i+6]!==2||m[i+11]!==2||m[i+12]!==0xff||m[i+13]!==0xff||m[i+14]!==0xff||m[i+15]!==0xff) continue;
      const pid = u32(m,i+2); if(!want.has(pid) || out.has(pid)) continue;
      const L = u32(m,i+16); if(L>40 || i+24+L>m.length) continue;
      const L2 = u32(m,i+20+L); if(L2<1 || L2>50 || i+24+L+L2>m.length) continue;
      out.set(pid, `${dec.decode(m.subarray(i+20,i+20+L))} ${dec.decode(m.subarray(i+24+L,i+24+L+L2))}`.trim());
    }
  }
  return out;
}
function compNames(ms, reports, fixtures, zstd){
  const dec = new TextDecoder(), names = new Map();
  for(const f of fixtures){
    if(!f.played || names.has(f.comp) || !reports.has(f.mid)) continue;
    const [st, sz] = reports.get(f.mid);
    let m; try{ m = zstd.decompress(ms.subarray(st, st+sz)); }catch(e){ continue; }
    for(let o=20; o<400; o++){ const r = readPair(m, o, dec); if(r){ names.set(f.comp, [r[0], r[1]]); break; } }
  }
  return names;
}
/* ---- clubs (game_db) ----
   Club records: [index][x][x] 00 [nation]... ff ff [long name][short name]. The id used in fixtures is stored inside the
   record of most professional clubs as  X X 00 00 [u32] 00 00 00 ff 00 ?? [id];  for the rest it is filled in from the
   neighbouring clubs, where the gap between index and id is the same on both sides. */
function saveClubs(g){
  const dec = new TextDecoder(), recs = [], seenA = new Set();
  const lim = Math.min(g.length-200, 30000000);
  for(let i=43; i<lim; i++){
    if(g[i]!==0xff || g[i+1]!==0xff || g[i+3]!==0 || g[i+4]!==0 || g[i+5]!==0) continue;
    const L = g[i+2]; if(L<2 || L>90) continue;
    const n0 = i+6;
    if(u32(g,n0-39)!==u32(g,n0-35)) continue;
    const A = u32(g,n0-43); if(A>200000 || seenA.has(A)) continue;
    const r = readPair(g, n0-4, dec); if(!r) continue;
    seenA.add(A); recs.push([n0, A, r[0], r[1]]);
  }
  recs.sort((a,b)=>a[0]-b[0]);
  const byId = new Map(), pairs = [], looseIds = [];
  for(let k=0;k<recs.length;k++){
    const [i, A, long, short] = recs[k], j = k+1<recs.length ? recs[k+1][0] : i+30000;
    /* the id sits after  [x][x] 00 00 .. .. 00 00 00 ff 00 ..  where the two x's are usually equal. They can differ
       (Roda JC Kerkrade, four seasons into a save), so the first match without that check is kept as a candidate and
       only used further down if nothing else claims the id and it fits the index order. */
    let loose = -1;
    for(let p=i; p<j-24; p++){
      if(g[p+8]!==0||g[p+9]!==0||g[p+14]!==0||g[p+15]!==0||g[p+16]!==0||g[p+17]!==0xff||g[p+18]!==0) continue;
      if(u32(g,p)!==u32(g,p+4)){ if(loose<0 && u32(g,p+20)>0 && u32(g,p+20)<200000) loose = p; continue; }
      const id = u32(g,p+20); if(id>=200000) continue;
      loose = -2; byId.set(id, [long, short]); pairs.push([A, id]); break;
    }
    if(loose>=0) looseIds.push([A, u32(g,loose+20), long, short]);
  }
  pairs.sort((a,b)=>a[0]-b[0]);
  /* most women's sides (and some smaller clubs) hold their id as  ff ff ff ff 00 ff 01 0N [id]  or  00 00 00 ff 01 0N [id].
     The first form matched all 220 clubs whose id was already known, so it is taken as it stands. The second can also turn
     up by chance, so that id is only taken when its gap from the index sits between the gaps of the nearest known clubs
     either side (ids are handed out in index order). */
  {
    const have = new Set(pairs.map(p=>p[0])), add = [];
    for(let k=0;k<recs.length;k++){
      const [i, A, long, short] = recs[k]; if(have.has(A)) continue;
      const end = Math.min(k+1<recs.length ? recs[k+1][0] : i+400, i+400);
      for(let p=i; p<end-8; p++){
        if(g[p]!==0xff || g[p+1]!==1 || g[p+2]<1 || g[p+2]>9 || g[p+5]>3 || g[p+6]!==0) continue;
        if(g[p-1]===0 && g[p-2]===0xff && g[p-3]===0xff && g[p-4]===0xff && g[p-5]===0xff){
          const id = u32(g,p+3); if(id && !byId.has(id)){ byId.set(id, [long, short]); add.push([A, id]); have.add(A); }
        }
        break;
      }
    }
    pairs.push(...add); pairs.sort((a,b)=>a[0]-b[0]); add.length = 0;
    const gapAt = A => { let lo = 0, hi = pairs.length; while(lo<hi){ const m = (lo+hi)>>1; if(pairs[m][0]<A) lo = m+1; else hi = m; }
      return [lo>0 ? pairs[lo-1][1]-pairs[lo-1][0] : -Infinity, lo<pairs.length ? pairs[lo][1]-pairs[lo][0] : Infinity]; };
    for(let k=0;k<recs.length;k++){
      const [i, A, long, short] = recs[k]; if(have.has(A)) continue;
      const end = Math.min(k+1<recs.length ? recs[k+1][0] : i+400, i+400);
      for(let p=i; p<end-8; p++){
        if(g[p]!==0xff || g[p+1]!==1 || g[p+2]<1 || g[p+2]>9 || g[p+5]>3 || g[p+6]!==0) continue;
        if(!(g[p-1]===g[p-2] && g[p-2]===g[p-3] && (g[p-1]===0 || g[p-1]===0xff))) continue;
        const id = u32(g,p+3); if(!id || id>=200000) break;
        const [lo, hi] = gapAt(A);
        if(id-A>=lo && id-A<=hi && !byId.has(id)){ byId.set(id, [long, short]); add.push([A, id]); }
        break;
      }
    }
    pairs.push(...add); pairs.sort((a,b)=>a[0]-b[0]);
  }
  const known = new Set(pairs.map(p=>p[0]));
  for(const [, A, long, short] of recs){
    if(known.has(A)) continue;
    let lo = 0, hi = pairs.length;
    while(lo<hi){ const m = (lo+hi)>>1; if(pairs[m][0]<A) lo = m+1; else hi = m; }
    if(lo>0 && lo<pairs.length && pairs[lo-1][1]-pairs[lo-1][0]===pairs[lo][1]-pairs[lo][0]){
      const id = A + pairs[lo][1]-pairs[lo][0]; if(!byId.has(id)) byId.set(id, [long, short]);
    }
  }
  /* candidates without the equal pair: taken when the id is free and its gap from the index (id - index) sits between
     the gaps of the nearest known clubs either side, as ids are handed out in index order */
  looseIds.forEach(([A, id, long, short])=>{
    if(byId.has(id)) return;
    let lo = null, hi = null;
    for(const [a, x] of pairs){ if(a<A) lo = x - a; else { hi = x - a; break; } }
    const gap = id - A;
    if(lo!==null && hi!==null && gap>=Math.min(lo, hi) && gap<=Math.max(lo, hi)){ byId.set(id, [long, short]); pairs.push([A, id]); }
  });
  return byId;
}
/* ---- every player with season stats: name and current club (game_db) ----
   A person's records start 01 00 6c 07 ?? [person id][u32]; the first record whose u32 is a known club gives the
   club, and the record with the name block gives the name ids. */
function savePlayers(g, pids, clubs){
  const club = new Map(), nameIds = new Map(), wage = new Map(), recs = personRecs(g);
  for(let r=0; r<recs.length; r++){ const i = recs[r]; if(i>=g.length-420) break;
    const pid = u32(g,i+5); if(!pids.has(pid)) continue;
    if(!club.has(pid)){ const c = u32(g,i+9); if(clubs.has(c)) club.set(pid, c); }
    /* weekly wage sits 17 bytes into the club record */
    if(!wage.has(pid) && clubs.has(u32(g,i+9))){ const w = u32(g,i+17); if(w>0 && w<5000000) wage.set(pid, w); }
    if(!nameIds.has(pid)){
      const k = svFind(g, MARK, i+13, i+420);
      if(k>=0){ const q = k+29, first = u32(g,q), sur = u32(g,q+5);
        if(first && sur && g[q+4]===0){
          /* [first] 00 [surname] 00 [common name or ff] 00 [full name] [date of birth: day of year, 1-based][year] */
          const L = u32(g,q+15); let dd = 0, yy = 0;
          if(L<200){ dd = u16(g,q+19+L); yy = u16(g,q+21+L); if(yy<1900 || yy>2200 || dd<1 || dd>366){ dd = 0; yy = 0; } }
          /* 22 bytes after the date of birth: the 8 personality attributes (1-20): adaptability, ambition, loyalty,
             pressure, professionalism, sportsmanship, temperament, controversy */
          const pr = L<200 && dd ? String.fromCharCode(...[...g.subarray(q+19+L+22, q+19+L+30)].map(v=>96+Math.min(20, Math.max(1, v)))) : '';
          nameIds.set(pid, [first, sur, u32(g,q+10), dd, yy, pr]);
        } }
    }
  }
  return {club, nameIds, wage};
}

/* ---- player attributes for the whole database (game_db) ----
   Block: [club][00 00 00 00][15 position ratings 1-20][54 attribute bytes 1-100]. Its owner is the first person record
   after it (01 00 6c 07 ?? [person id][same club]). Attribute bytes are stored 1-100; the game shows them /5 on 1-20.
   Ability: the u16 39 bytes before the block is current ability, 37 bytes before is potential ability. */
const SAVE_ATT_SLOT = {cr:0,dr:1,fn:2,hd:3,ls:4,mr:5,mv:6,ps:7,pn:8,tk:9,vs:10,hn:11,ae:12,ca:13,cm:14,kc:15,th:16,an:17,dc:18,oo:19,pt:20,rf:21,ft:22,tc:23,lf:24,ri:25,fl:26,cs:27,tm:28,wr:29,lt:30,ec:31,ro:32,tp:33,ac:34,fk:35,st:36,sm:37,pc:38,jm:39,ld:40,bl:42,br:43,ag:45,al:46,nf:50,de:51,cp:52,cc:53};
/* position bytes: 0 GK, 1 SW, 2 DL, 3 DC, 4 DR, 5 DM, 6 ML, 7 MC, 8 MR, 9 AML, 10 AMC, 11 AMR, 12 ST, 13 WBL, 14 WBR */
const SAVE_POS_SLOT = {goa:0,dls:2,dce:3,drs:4,dmc:5,mls:6,mce:7,mrs:8,aml:9,amc:10,amr:11,ace:12,wbl:13,wbr:14};
function saveAttributes(g, clubs){
  /* pass 1: every attribute block */
  const blocks = [];
  const lim = g.length-80;
  for(let p=4; p<lim; p++){
    if(g[p-1]!==0 || g[p-2]!==0 || g[p-3]!==0 || g[p-4]!==0) continue;
    let ok = true;
    for(let k=0;k<15;k++){ const v = g[p+k]; if(v<1 || v>20){ ok = false; break; } }
    if(!ok) continue;
    for(let k=15;k<69;k++){ const v = g[p+k]; if(v<1 || v>100){ ok = false; break; } }
    if(!ok) continue;
    blocks.push(p+15); p += 68;
  }
  /* pass 2: each block's owner is the first person record before the next block */
  const out = new Map();
  for(let n=0; n<blocks.length; n++){
    const b = blocks[n], end = Math.min(n+1<blocks.length ? blocks[n+1]-23 : g.length-13, b+40000);
    const c0 = g[b-23], c1 = g[b-22], c2 = g[b-21], c3 = g[b-20];
    for(let i=b+54; i<end; i++){
      if(g[i]!==0x01||g[i+1]!==0||g[i+2]!==0x6c||g[i+3]!==0x07) continue;
      const same = g[i+9]===c0 && g[i+10]===c1 && g[i+11]===c2 && g[i+12]===c3;
      const pid = u32(g,i+5), cl = u32(g,i+9);
      /* youth players: the block carries the youth team, the record the club */
      if(!same && !(cl>=0x84 && clubs.has(cl) && pid<0x400000 && (pid & 0xff)!==0)) continue;
      /* the u32 right after the attributes is the player's value in pounds */
      if(!out.has(pid)) out.set(pid, {at:b, ca:u16(g,b-39), pa:u16(g,b-37), value:u32(g,b+54)});
      break;
    }
  }
  return out;
}

/* ---- men's or women's football (game_db) ----
   Each player has a record  ?? [flags] 40 ?? ?? 00 00 00 [person id][unique id][unique id];  bit 0x10 of [flags] is set
   for women. Checked against 20,000+ players at clubs with men's fixtures (none set) and players at known women's
   sides. Returns the women's ids; players without the record are left out (they read as men). */
function saveWomen(g, pids){
  const w = new Set(), seen = new Set();
  for(let q=2; (q = g.indexOf(0x40, q))!==-1; q++){
    const p = q+6; if(p>=g.length-12) break;
    if(g[p-1]!==0 || g[p-2]!==0 || g[p-3]!==0) continue;
    const pid = u32(g,p); if(!pids.has(pid) || seen.has(pid)) continue;
    const a = u32(g,p+4); if(a===0 || a!==u32(g,p+8)) continue;
    seen.add(pid); if(g[p-7] & 0x10) w.add(pid);
  }
  return w;
}
async function readSave(file, zstd, progress){
  /* yield between steps so the page can show progress */
  const step = async s => { if(progress) progress(s); await new Promise(r=>setTimeout(r, 30)); };
  await step('Reading the save index');
  const ents = await saveIndex(file, zstd);
  await step('Reading tactics');
  const tm = await saveSection(file, zstd, ents, 'tactics_man.dat');
  const T = saveTactics(tm);
  if(!T.tactics.length) throw new Error('No tactics were found in this save.');
  await step('Reading season stats');
  let ps = await saveSection(file, zstd, ents, 'player_stats.dat');
  /* your club: the one named at the top of the tactics; failing that, the club most of your match-day squad have stats
     for; failing that (no matches yet), the club their player records say they're registered to (checked further down) */
  const fromHeader = headerClub(tm), fromStats = statsClub(ps, T.best);
  let club = fromHeader ?? fromStats;
  const allStats = seasonStats(ps, null);
  ps = null;
  await step('Reading fixtures and results');
  const allFx = saveFixtures(await saveSection(file, zstd, ents, 'fix_man.dat'));
  let ms = ents['match_stats_cfg.dat'] ? await saveSection(file, zstd, ents, 'match_stats_cfg.dat') : null;
  await step('Unpacking the player database (the slow part)');
  let g = await saveSection(file, zstd, ents, 'game_db.dat');
  await step('Finding every club and player');
  const clubs = saveClubs(g);
  const tabs = findNameTables(g);
  await step('Reading every player\'s attributes');
  const A = saveAttributes(g, clubs);
  const bestIds = T.best.filter(Boolean);
  const P = savePlayers(g, new Set([...allStats.keys(), ...A.keys(), ...bestIds]), clubs);
  if(club===null || !clubs.has(club)){
    const votes = new Map(); bestIds.forEach(pid=>{ const c = P.club.get(pid); if(c!==undefined) votes.set(c, (votes.get(c)||0)+1); });
    let top = null, n = 0; votes.forEach((v,c)=>{ if(v>n){ n = v; top = c; } });
    if(n>=3) club = top;
    else if(club===null) club = fromStats;
  }
  if(club===null) throw new Error('Couldn\'t work out which club you manage in this save. Is a match-day squad picked for your first-team tactic?');
  const mine = allFx.filter(f=>f.played && (f.home===club || f.away===club));
  const playedAll = allFx.filter(f=>f.played);
  const season = mine.length ? Math.max(...mine.map(f=>f.season))
    : playedAll.length ? Math.max(...playedAll.map(f=>f.season))
    : allFx.length ? Math.max(...allFx.map(f=>f.season)) : 0;
  const fixtures = allFx.filter(f=>f.season===season);
  let comps = new Map(), reports = null;
  if(ms){
    await step('Reading competition names');
    reports = matchReports(ms);
    comps = compNames(ms, reports, fixtures, zstd);
  }
  await step('Finding your squad');
  const people = clubPeople(g, club);
  const women = saveWomen(g, new Set([...allStats.keys(), ...A.keys()]));
  /* scouting data: attributes as 1-20 (letters a-t), position ratings, ability; skip the very weakest */
  const enc = v => String.fromCharCode(96 + Math.min(20, Math.max(1, v)));
  const scRaw = new Map(), loanAt = new Map(), youthAt = new Map(), devRaw = new Map();
  /* Team strength: the average CA of each team's 16 best players, for first teams and youth and reserve sides alike.
     The opposition a team faced this season is the average strength of its opponents in the matches it has played. */
  const byTeam = new Map();
  A.forEach((a)=>{ const t = u32(g,a.at-23); if(!t || t===0xffffffff) return; let l = byTeam.get(t); if(!l){ l = []; byTeam.set(t, l); } l.push(a.ca); });
  const teamStr = new Map();
  byTeam.forEach((l,t)=>{ if(l.length<11) return; l.sort((x,y)=>y-x); const top = l.slice(0,16); teamStr.set(t, top.reduce((s,v)=>s+v,0)/top.length); });
  const faced = new Map();
  const addOpp = (team, opp) => { const s = teamStr.get(opp); if(s===undefined) return; const o = faced.get(team) || [0,0]; o[0] += s; o[1]++; faced.set(team, o); };
  fixtures.forEach(f=>{ if(!f.played) return; addOpp(f.home, f.away); addOpp(f.away, f.home); });
  /* a club's own second team can be a club in its own right ('SV Waldhof Mannheim 07 II'): treat a team whose name
     starts with the contract club's name as a reserve side, not a loan */
  const reserveOf = (team, pc) => { const t = clubs.get(team), c = clubs.get(pc); if(!t || !c) return false;
    return [0,1].some(k=>c[k] && t[k] && t[k]!==c[k] && t[k].startsWith(c[k]+' ')); };
  A.forEach((a, pid)=>{
    const pc = P.club.get(pid);
    if(a.pa<90 && a.ca<70 && pc!==club && u32(g,a.at-23)!==club) return;
    const att = ATT_KEYS.map(k=>enc(Math.round(g[a.at+SAVE_ATT_SLOT[k]]/5))).join('');
    const pos = POS_KEYS.map(k=>enc(g[a.at-15+SAVE_POS_SLOT[k]])).join('');
    /* height in cm, 82 bytes into the attribute block */
    const ht = g[a.at+82];
    /* the team the player is in now, 23 bytes before the attributes: their club; one of its youth or reserve sides
       (ids that aren't clubs); or, out on loan, another club */
    const team = u32(g,a.at-23), where = team===pc ? 0 : clubs.has(team) && !reserveOf(team, pc) ? 2 : 1;
    if(where===2) loanAt.set(pid, team); else if(where===1) youthAt.set(pid, team);
    scRaw.set(pid, [a.ca, a.pa, pos, att, where, a.value, P.wage.get(pid) || 0, ht>=140 && ht<=220 ? ht : 0]);
    if(pc===club || team===club){ const b = [Math.min(255, a.ca), Math.min(255, a.pa)]; for(let k=0;k<54;k++) b.push(g[a.at+k]);
      devRaw.set(pid, b.map(v=>v.toString(16).padStart(2,'0')).join('')); }
  });
  const want = [new Set(), new Set(), new Set()];
  const addWant = (f,s,c) => { want[0].add(f); want[1].add(s); if(c!==0xffffffff) want[2].add(c); };
  people.forEach(p=>addWant(p.first, p.sur, p.common));
  P.nameIds.forEach(([f,s,c])=>addWant(f,s,c));
  const F = readNames(g, tabs[0], want[0]), Su = readNames(g, tabs[1], want[1]), Co = readNames(g, tabs[2], want[2]);
  g = null;
  /* players the database pass couldn't name: try the match reports */
  const unnamed = new Set([...allStats.keys()].filter(pid=>{ const ids = P.nameIds.get(pid); return !ids || F.get(ids[0])===undefined || Su.get(ids[1])===undefined; }));
  let extra = new Map();
  if(ms && unnamed.size){ await step('Filling in names from match reports'); extra = reportNames(ms, reports, fixtures, zstd, unnamed); }
  ms = null;
  const named = new Map();
  people.forEach(p=>{ const f = F.get(p.first), s = Su.get(p.sur); if(f===undefined || s===undefined) return;
    named.set(p.pid, {pid:p.pid, first:f, sur:s, common:p.common!==0xffffffff ? (Co.get(p.common)||'') : ''}); });
  const stats = new Map(); named.forEach((p,pid)=>{ if(allStats.has(pid)) stats.set(pid, allStats.get(pid)); });
  /* everything for the Team and Data hub views, kept compact */
  const fx = fixtures.filter(f=>comps.has(f.comp));
  const usedClubs = new Set();
  fx.forEach(f=>{ usedClubs.add(f.home); usedClubs.add(f.away); });
  const pl = {}, sc = {};
  const none = {apps:0, subs:0, mins:0, goals:0, assists:0, xg:0, xa:0, avg:null, hc:-1, ext:Array(18).fill(0)};
  new Set([...allStats.keys(), ...scRaw.keys()]).forEach(pid=>{
    const s = allStats.get(pid) || none;
    const ids = P.nameIds.get(pid);
    const f = ids && F.get(ids[0]), su = ids && Su.get(ids[1]), co = ids && ids[2]!==0xffffffff ? Co.get(ids[2]) : '';
    const name = f!==undefined && su!==undefined && f!==null && su!==null && ids ? (co || `${f} ${su}`.trim()) : extra.get(pid);
    if(!name) return;
    const c = P.club.get(pid) ?? (clubs.has(s.hc) ? s.hc : -1); if(c>=0) usedClubs.add(c);
    pl[pid] = [name, c, s.apps, s.subs, s.mins, s.goals, s.assists, s.xg, s.xa, s.avg===null ? -1 : Math.round(s.avg*1000)/1000, ...s.ext];
    const r = scRaw.get(pid);
    if(r) sc[pid] = [ids ? ids[3] || 0 : 0, ids ? ids[4] || 0 : 0, ...r.slice(0,7), ids && ids[5] ? ids[5] : '', r[7]];
  });
  const loan = {}; loanAt.forEach((t,pid)=>{ if(sc[pid]){ loan[pid] = t; usedClubs.add(t); } });
  const youth = {}; youthAt.forEach((t,pid)=>{ if(sc[pid]) youth[pid] = t; });
  /* [team strength, average strength of opponents faced, matches that average is from] for every team players are in */
  const ts = {};
  new Set([...usedClubs, ...Object.values(youth)]).forEach(t=>{ const s = teamStr.get(t), o = faced.get(t);
    if(s!==undefined || o) ts[t] = [s!==undefined ? Math.round(s*10)/10 : -1, o ? Math.round(o[0]/o[1]*10)/10 : -1, o ? o[1] : 0]; });
  const clubNames = {}; usedClubs.forEach(c=>{ const n = clubs.get(c); if(n) clubNames[c] = n; });
  /* development snapshot for your own players: CA, PA and the attributes at the game's 1-100 precision, as hex, so the
     board can show changes between reads, including ones too small to move the 1-20 number */
  const dev = {}; devRaw.forEach((hex, pid)=>{ if(sc[pid]) dev[pid] = hex; });
  const hub = {season, club, clubs:clubNames, comps:Object.fromEntries(comps),
    fx: fx.map(f=>[f.comp, f.home, f.away, f.yr, f.day, f.played ? 1 : 0, f.hg, f.ag, f.goals.flat()]), pl, sc,
    w:[...women].filter(pid=>pl[pid]), loan, youth, ts, dev};
  return {club, best:T.best, tactics:T.tactics, people:named, stats, hub};
}

/* ================= TACTIC AND STATS FROM THE SAVE =================
   Turns what the save reader found into board state. Roles are matched by their in-game name; anything the board
   can't place is reported, never guessed. What's kept between visits (tactics, names, season stats) is small. */
const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const IP_BY_NAME = Object.fromEntries(Object.entries(IP).map(([k,r])=>[norm(r.name),k]));
const OOP_BY_NAME = Object.fromEntries(Object.entries(OOP).map(([k,r])=>[norm(r.name),k]));
const SAVE_KEY = 'half-space-save-v1';

function compactSave(r, fileName){
  const people = {}; r.people.forEach(p=>{ people[p.pid] = [p.first, p.sur, p.common]; });
  const stats = {}; r.stats.forEach((s,pid)=>{ stats[pid] = [s.apps, s.subs, s.mins, s.goals, s.assists, s.xg, s.xa, s.avg===null ? -1 : Math.round(s.avg*1000)/1000]; });
  const tactics = r.tactics.filter(t=>!t.dup).map(t=>({name:t.name || 'Unnamed tactic', active:t.first,
    slots:t.slots.map(s=>[s.ip_at, s.ip_bit, s.ip_m, s.oop_at, s.oop_bit, s.oop_m, s.ip_pi, s.oop_pi]),
    ov:t.overrides.filter(o=>o.active).map(o=>[o.pid, o.pos, o.bit, o.m, o.pi]), ins: t.ins ? [t.ins.ment, t.ins.ti] : null}));
  return {file:String(fileName).slice(0,120), best:r.best.slice(0,20), people, stats, tactics, pick:Math.max(0, tactics.findIndex(t=>t.active))};
}
function validSave(d){
  const okStr = x => typeof x==='string' && x.length<=200;
  return d && okStr(d.file) && Array.isArray(d.best) && d.best.every(Number.isInteger) && d.people && typeof d.people==='object' && d.stats && typeof d.stats==='object'
    && Array.isArray(d.tactics) && d.tactics.length && Number.isInteger(d.pick)
    && Object.values(d.people).every(v=>Array.isArray(v) && v.length===3 && v.every(okStr))
    && Object.values(d.stats).every(v=>Array.isArray(v) && v.length===8 && v.every(x=>typeof x==='number' && isFinite(x)))
    && d.tactics.every(t=>okStr(t.name) && Array.isArray(t.slots) && t.slots.length===11 && Array.isArray(t.ov)
      && t.slots.every(s=>Array.isArray(s) && (s.length===6 || (s.length===8 && [s[6],s[7]].every(a=>Array.isArray(a) && a.every(Number.isInteger)))) && typeof s[0]==='string' && typeof s[3]==='string')
      && (t.ins==null || (Array.isArray(t.ins) && t.ins.length===2 && Number.isInteger(t.ins[0])
        && (Number.isInteger(t.ins[1]) || (t.ins[1] && typeof t.ins[1]==='object' && Object.values(t.ins[1]).every(Number.isInteger))))));
}
function loadSaveStore(){ try{ const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return validSave(d) ? d : null; }catch(e){ return null; } }
function storeSave(){ try{ if(S.save) localStorage.setItem(SAVE_KEY, JSON.stringify(S.save)); }catch(e){} }

const personName = per => per[2] || `${per[0]} ${per[1]}`.trim();
const personShort = per => (per[2] || per[1] || per[0]).slice(0,20);
function squadFor(per, pid){
  if(!S.squad) return null;
  const bySave = pid ? sqById('save:'+pid) : null; if(bySave) return bySave;
  if(!per) return null;
  const f = norm(per[0]), s = norm(per[1]);
  for(const t of S.squad.teams) for(const q of t.players){ const [a,b] = q.id.split('|'); if(norm(a)===f && norm(b)===s) return q; }
  return null;
}
/* The save person (id) behind board slot i, if any */
function personOf(i){
  if(!S.save) return null;
  const p = S.players[i], sq = sqOf(i);
  if(sq){
    if(savePid(sq.id)) return savePid(sq.id);
    const [f,s] = sq.id.split('|').map(norm);
    for(const [pid,per] of Object.entries(S.save.people)) if(norm(per[0])===f && norm(per[1])===s) return +pid;
    return null;
  }
  return p.spid && S.save.people[p.spid] ? p.spid : null;
}
function statsOf(pid){
  const v = pid && S.save ? S.save.stats[pid] : null;
  return v ? {apps:v[0], subs:v[1], mins:v[2], goals:v[3], assists:v[4], xg:v[5], xa:v[6], avg:v[7]<0 ? null : v[7]} : null;
}

function roleKey(phase, bit, group){
  const name = (phase==='ip' ? SAVE_IP_ROLES : SAVE_OOP_ROLES)[bit];
  const k = name ? (phase==='ip' ? IP_BY_NAME : OOP_BY_NAME)[norm(name)] : null;
  return k && (phase==='ip' ? IP_POOL : OOP_POOL)[group].includes(k) ? k : null;
}
const badShape = codes => new Set(codes).size!==11 || codes.some(c=>!GRID[c]) || codes.filter(c=>c==='GK').length!==1;

/* One tactic from the save as board players. Players come from the save's match-day selection, which it only keeps
   for the active tactic (the first 11 IDs are in that tactic's slot order). */
/* player instruction numbers in the save (the game's own list) -> [board instruction, option, phase]. Numbers with no
   place on the board: 5-6 cross more/less often, 9 and 11 cross to near post / centre, 20-21 more expressive /
   disciplined, 28 switch position, 36-42 box movement and target areas. */
const PI_FROM_SAVE = {1:['pst',0,'ip'], 2:['pst',2,'ip'], 3:['prk',2,'ip'], 4:['prk',0,'ip'], 7:['crf',2,'ip'], 8:['crf',1,'ip'],
  10:['crs',1,'ip'], 12:['crs',2,'ip'], 13:['drf',2,'ip'], 14:['drf',0,'ip'], 15:['drd',2,'ip'], 16:['drd',1,'ip'], 17:['hub',1,'ip'],
  18:['sho',2,'ip'], 19:['sho',0,'ip'], 22:['fwd',2,'ip'], 23:['fwd',0,'ip'], 24:['fom',1,'ip'], 25:['awd',2,'ip'], 26:['awd',1,'ip'],
  27:['awd',3,'ip'], 29:['tpr',2,'oop'], 30:['tpr',0,'oop'], 31:['tkl',2,'oop'], 32:['tkl',0,'oop'], 33:['mrk',1,'oop'],
  34:['mtg',2,'oop'], 35:['mtg',1,'oop']};
function tacticFromSave(sv, ti, spids){
  const t = sv.tactics[ti], notes = [], piOther = new Set(); let piRead = false;
  const ic = t.slots.map(s=>s[0]), oc = t.slots.map(s=>s[3]);
  if(badShape(ic) || badShape(oc) || oc[ic.indexOf('GK')]!=='GK') throw new Error(`"${t.name}" has a shape this board can't show.`);
  const players = t.slots.map(([ia,ib,,oa,ob,,ipi,opi],k)=>({name:'', pid:'', spid: spids ? spids[k] : t.active ? (sv.best[k]||0) : 0, pi:{}, ip_at:ia, ip:'', oop_at:oa, oop:'', run:'', target:'', ib, ob, ipi, opi}));
  /* Player-specific roles (the game's per-player settings). Each holds one phase; the phase is the one whose slot at
     that position carries the same marker, or failing that the only phase where the role exists there. */
  const applied = [];
  t.ov.forEach(([pid,pos,bit,m,opi])=>{
    const p = players.find(x=>x.spid && x.spid===pid); if(!p) return;
    const inIP = p.ip_at===pos, inOOP = p.oop_at===pos;
    if(!inIP && !inOOP) return;
    const sIP = t.slots.find(s=>s[0]===pos), sOOP = t.slots.find(s=>s[3]===pos);
    const mIP = inIP && sIP && sIP[2]===m, mOOP = inOOP && sOOP && sOOP[5]===m;
    let ph = mIP && !mOOP ? 'ip' : mOOP && !mIP ? 'oop' : null;
    if(!ph){
      const okI = inIP && roleKey('ip', bit, groupOf(ic,pos)), okO = inOOP && roleKey('oop', bit, groupOf(oc,pos));
      ph = okI && !okO ? 'ip' : okO && !okI ? 'oop' : null;
    }
    const pis = Array.isArray(opi) && opi.every(Number.isInteger) ? opi : null;
    if(ph==='ip'){ p.ib = bit; if(pis) p.ipi = pis; applied.push(p); }
    else if(ph==='oop'){ p.ob = bit; if(pis) p.opi = pis; applied.push(p); }
  });
  players.forEach(p=>{
    const gi = groupOf(ic, p.ip_at), go = groupOf(oc, p.oop_at);
    p.ip = roleKey('ip', p.ib, gi); p.oop = roleKey('oop', p.ob, go);
    if(!p.ip){ const n = SAVE_IP_ROLES[p.ib]; notes.push(`${n ? n : 'The in-possession role'} at ${lab(p.ip_at)} isn't one this board has there, so ${lab(p.ip_at)} has the default role.`); p.ip = IP_DEF[gi]; }
    if(!p.oop){ const n = SAVE_OOP_ROLES[p.ob]; notes.push(`${n ? n : 'The out-of-possession role'} at ${lab(p.oop_at)} isn't one this board has there, so ${lab(p.oop_at)} has the default role.`); p.oop = OOP_DEF[go]; }
    const per = sv.people[p.spid], sq = squadFor(per, p.spid);
    if(sq) p.pid = sq.id; else if(per) p.name = personShort(per);
    /* player instructions: an in-possession one counts only from the in-possession entry, and the same out of possession */
    const pin = Array.isArray(p.ipi), pon = Array.isArray(p.opi);
    if(pin) p.ipi.forEach(b=>{ const m = PI_FROM_SAVE[b]; if(m && m[2]==='ip') p.pi[m[0]] = m[1]; else if(!m) piOther.add(b); });
    if(pon) p.opi.forEach(b=>{ const m = PI_FROM_SAVE[b]; if(m && m[2]==='oop') p.pi[m[0]] = m[1]; else if(!m) piOther.add(b); });
    if(pin || pon) piRead = true;
    delete p.ib; delete p.ob; delete p.ipi; delete p.opi;
  });
  return {players, notes, applied:applied.length, t, piRead, piOther:piOther.size};
}
function applySaveTactic(ti){
  const sv = S.save, out = $('#svOut');
  try{
    /* only the active tactic has a stored XI, so for another tactic that XI is placed by nearest position */
    const t = sv.tactics[ti], ai = sv.tactics.findIndex(x=>x.active);
    let spids = null;
    if(!t.active && ai>=0){
      const a = sv.tactics[ai].slots, ic = t.slots.map(s=>s[0]);
      const nc = matchCodes(a.map(s=>GRID[s[0]]), ic, a.findIndex(s=>s[0]==='GK'));
      spids = Array(11).fill(0); nc.forEach((c,k)=>{ spids[ic.indexOf(c)] = sv.best[k] || 0; });
    }
    const r = tacticFromSave(sv, ti, spids), notes = r.notes;
    if(spids) notes.unshift('The save only keeps a match-day XI for your active tactic, so that XI is placed here by nearest position.');
    S.players = r.players; S.preset = null; S.sel = null;
    /* team instructions from the save: Mentality and every instruction decoded so far. Ones not decoded yet go back
       to their defaults rather than keep whatever the board had, so the panel doesn't show settings the save never had. */
    const tins = Array.isArray(t.ins) ? t.ins : null;
    let readTI = false;
    if(tins){
      const ti = typeof tins[1]==='number' ? {line:tins[1]} : tins[1];   // saves stored by v16-18 kept only Defensive Line
      if(typeof tins[1]==='object'){ readTI = true; ALL_INS.forEach(d=>{ S.ins[d.k] = d.n; }); }
      if(tins[0]>=0 && tins[0]<MENT.o.length) S.ins.ment = tins[0];
      Object.entries(ti).forEach(([k,v])=>{ const d = INS_BY[k]; if(d && v>=0 && v<d.o.length) S.ins[k] = v; });
    }
    S.ball = {ip:Object.assign({}, BALL_AT.ip[1]), oop:Object.assign({}, BALL_AT.oop[S.ins.loe])};
    sv.pick = ti; storeSave();
    const missing = r.players.filter(p=>!p.pid && p.spid).length;
    if(r.applied) notes.push(`${r.applied} player-specific role${r.applied===1?'':'s'} from the save applied.`);
    if(S.squad && missing) notes.push(missing===1 ? `1 of these players isn't in your squad in this save, so they have no attributes or effectiveness here.` : `${missing} of these players aren't in your squad in this save, so they have no attributes or effectiveness here.`);
    /* a save with no match-day squad picked leaves the board empty, so fill it */
    if(S.squad && S.players.every(p=>!p.pid && !p.spid) && pickBest()) notes.push(`No match-day squad is picked in this save, so the board shows the best XI from your ${S.squad.teams[S.team].name.toLowerCase()} instead.`);
    const piCnt = r.players.reduce((n,p)=>n+piCount(p), 0);
    notes.push(readTI ? `Mentality (${MENT.o[S.ins.ment]}) and the team instructions come from the save.`
      : tins ? 'Load the save again to read its team instructions.' : 'Team instructions weren\'t found for this tactic, so those are unchanged.');
    notes.push(r.piRead ? `Player instructions come from the save: ${piCnt ? `${piCnt} set across the XI` : 'none are set'}.${r.piOther ? ` ${r.piOther} other kind${r.piOther===1?'':'s'} of player instruction in this tactic ha${r.piOther===1?'s':'ve'} no place on the board yet.` : ''}`
      : 'Load the save again to read its player instructions.');
    out.innerHTML = `<ul class="checks"><li class="info">${esc(`${r.t.name}: ${shapeName(ipCodes())} in possession, ${shapeName(oopCodes())} out of possession.`)}</li>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`;
    renderAll();
  }catch(e){
    out.innerHTML = `<ul class="checks"><li class="warn">${esc(e.message)}</li></ul>`;
  }
}
let saveBusy = false;
async function loadSave(file){
  const msg = $('#svMsg'), run = $('#svRun'), status = $('#svStatus');
  if(saveBusy) return;
  msg.hidden = true;
  if(!/\.fm$/i.test(file.name)){ msg.textContent = 'Choose an FM27 save file (.fm) from Documents\\Sports Interactive\\Football Manager 27\\games.'; msg.hidden = false; return; }
  if(typeof fzstd==='undefined'){ msg.textContent = 'The unpacking library didn\'t load. Check your connection and reload the page.'; msg.hidden = false; return; }
  saveBusy = true; run.hidden = false; $('#saveIn').disabled = true;
  try{
    hubStatus('Starting…');
    const r = await readSave(file, fzstd, s=>{ status.textContent = s + '…'; hubStatus(s + '…'); });
    S.save = compactSave(r, file.name);
    HB = buildHub(r.hub); hubStore(r.hub);
    /* your squad, with attributes, straight from the save */
    const sq = HB.sc.size ? squadFromHub(HB) : null;
    if(sq && validCompact(sq)){ S.squad = decodeSquad(sq); S.team = 0; try{ localStorage.setItem(SQUAD_KEY, JSON.stringify(sq)); }catch(e){} }
    hubState.comp = null; hubState.a = null; hubState.b = null;
    renderSaveSec();
    cloudKeep(r.hub); devKeep(r.hub);
    applySaveTactic(S.save.pick);
    renderTab();
    toast(`Read ${S.save.tactics.length} tactic${S.save.tactics.length===1?'':'s'}, ${HB.fx.length.toLocaleString('en-GB')} matches and ${HB.pl.size.toLocaleString('en-GB')} players`);
  }catch(e){
    msg.textContent = (e && e.message) || 'That save couldn\'t be read.';
    if(e instanceof RangeError) msg.textContent = 'Your browser ran out of memory reading the save. Close other tabs and try again.';
    msg.hidden = false; hubStatus(msg.textContent);
  }finally{ saveBusy = false; run.hidden = true; $('#saveIn').disabled = false; }
}
function renderSaveSec(){
  const sv = S.save, f = $('#svPickF');
  $('#svSub').textContent = sv ? sv.file.replace(/\.fm$/i,'') : '';
  f.hidden = !sv;
  if(sv) $('#svPick').innerHTML = sv.tactics.map((t,k)=>`<option value="${k}"${k===sv.pick?' selected':''}>${esc(t.name)}${t.active ? ' (active)' : ''}</option>`).join('');
}

/* ---- season stats ---- */
const ST_COLS = [
  {k:'name', h:'Player', v:r=>r.sort, txt:true},
  {k:'apps', h:'Apps', v:r=>r.apps+r.subs, f:r=>`${r.apps}${r.subs ? ` (${r.subs})` : ''}`},
  {k:'mins', h:'Mins', v:r=>r.mins, f:r=>r.mins.toLocaleString('en-GB')},
  {k:'goals', h:'Gls', v:r=>r.goals},
  {k:'xg', h:'xG', v:r=>r.xg, f:r=>r.xg.toFixed(2)},
  {k:'gxg', h:'Gls − xG', v:r=>r.goals-r.xg, f:r=>{ const d = r.goals-r.xg; return `<b class="${d>=1?'hi':d<=-1?'lo':''}">${d>0?'+':d<0?'−':''}${Math.abs(d).toFixed(2)}</b>`; }, html:true},
  {k:'assists', h:'Ast', v:r=>r.assists},
  {k:'xa', h:'xA', v:r=>r.xa, f:r=>r.xa.toFixed(2)},
  {k:'p90', h:'xG+xA /90', v:r=>r.mins>=270 ? (r.xg+r.xa)*90/r.mins : -1, f:r=>r.mins>=270 ? ((r.xg+r.xa)*90/r.mins).toFixed(2) : '–'},
  {k:'avg', h:'Av Rat', v:r=>r.avg===null ? -1 : r.avg, f:r=>r.avg===null ? '–' : r.avg.toFixed(2)},
];
let stSort = {k:'mins', d:-1};
function renderSeason(){
  const sec = $('#seasonSec');
  if(!sec) return;
  if(!S.save){ sec.hidden = true; return; }
  const onBoard = new Map(); S.players.forEach((_,k)=>{ const pid = personOf(k); if(pid) onBoard.set(pid, k); });
  const rows = Object.entries(S.save.stats).map(([pid,v])=>{ const per = S.save.people[pid]; const s = statsOf(pid);
    return per && s ? Object.assign(s, {pid:+pid, name:personName(per), sort:norm(per[1] || personName(per))}) : null; }).filter(Boolean);
  const played = rows.filter(r=>r.apps+r.subs>0);
  const col = ST_COLS.find(c=>c.k===stSort.k) || ST_COLS[2];
  played.sort((a,b)=>{ const x = col.v(a), y = col.v(b); return (col.txt ? String(x).localeCompare(String(y)) : x-y) * stSort.d || b.mins-a.mins; });
  $('#seasonSub').textContent = S.save.file.replace(/\.fm$/i,'');
  $('#seasonTbl').innerHTML = `<thead><tr>${ST_COLS.map(c=>`<th scope="col"${c.txt?' class="txt"':''} aria-sort="${c.k===stSort.k ? (stSort.d>0?'ascending':'descending') : 'none'}"><button data-k="${c.k}">${esc(c.h)}</button></th>`).join('')}</tr></thead>
    <tbody>${played.map(r=>{ const k = onBoard.get(r.pid);
      return `<tr${k!==undefined ? ' class="on"' : ''}>${ST_COLS.map(c=>c.txt
        ? `<th scope="row" class="txt">${esc(r.name)}${k!==undefined ? ` <span class="xi">${lab(S.players[k].ip_at)}</span>` : ''}</th>`
        : `<td>${c.html ? c.f(r) : esc(c.f ? c.f(r) : String(c.v(r)))}</td>`).join('')}</tr>`; }).join('')}</tbody>`;
  const hidden = rows.length - played.length;
  $('#seasonNote').textContent = `This season's totals for your club's players, from the save. Young players' figures may come from youth or reserve matches. Average rating is worked out from the save's match ratings and can differ from the game's by 0.01 or 0.02. Per-90 figures need at least 270 minutes.${hidden ? ` ${hidden} player${hidden===1?' has':'s have'} no appearances and ${hidden===1?'is':'are'} left out.` : ''}`;
  $('#seasonTbl').querySelectorAll('thead button').forEach(b=>b.addEventListener('click', ()=>{
    const k = b.dataset.k; stSort = stSort.k===k ? {k, d:-stSort.d} : {k, d: k==='name' ? 1 : -1}; renderSeason();
  }));
  sec.hidden = false;
}
function seasonBlock(i){
  const s = statsOf(personOf(i));
  if(!s) return '';
  const cell = (t, v, sm) => `<div><dt>${t}</dt><dd>${v}${sm ? `<small>${sm}</small>` : ''}</dd></div>`;
  return `<div class="phase"><div class="phase-h"><span class="lbl">This season</span><span class="sub" style="margin-left:auto">from your save</span></div>
    <dl class="stats">${cell('Apps', `${s.apps}${s.subs ? ` (${s.subs})` : ''}`, `${s.mins.toLocaleString('en-GB')} mins`)}${cell('Goals', s.goals, `xG ${s.xg.toFixed(2)}`)}${cell('Assists', s.assists, `xA ${s.xa.toFixed(2)}`)}${cell('Av rating', s.avg===null ? '–' : s.avg.toFixed(2))}</dl></div>`;
}

/* ================= TEAM AND DATA HUB =================
   Built from the save: every fixture and result this season (with scorers), competition and club names, and every
   player's season figures. Kept in this browser (IndexedDB) so it survives a reload; it's about 3 MB. */
const HUB_DB = 'half-space', HUB_STORE = 'hub';
let HB = null;
function idbOpen(){
  return new Promise((res, rej)=>{
    try{ const r = indexedDB.open(HUB_DB, 1); r.onupgradeneeded = ()=>r.result.createObjectStore(HUB_STORE); r.onsuccess = ()=>res(r.result); r.onerror = ()=>rej(r.error); }
    catch(e){ rej(e); }
  });
}
async function hubStore(h){
  try{ const db = await idbOpen(); await new Promise((res, rej)=>{ const tx = db.transaction(HUB_STORE, 'readwrite'); tx.objectStore(HUB_STORE).put(h, 'current'); tx.oncomplete = res; tx.onerror = ()=>rej(tx.error); }); db.close(); }catch(e){}
}
async function hubRestore(){
  try{
    const db = await idbOpen();
    const v = await new Promise((res, rej)=>{ const r = db.transaction(HUB_STORE).objectStore(HUB_STORE).get('current'); r.onsuccess = ()=>res(r.result); r.onerror = ()=>rej(r.error); });
    db.close(); return validHub(v) ? v : null;
  }catch(e){ return null; }
}
function validHub(h){
  return h && Number.isInteger(h.season) && Number.isInteger(h.club) && h.clubs && typeof h.clubs==='object' && h.comps && typeof h.comps==='object'
    && Array.isArray(h.fx) && h.fx.every(a=>Array.isArray(a) && a.length===9 && Array.isArray(a[8])) && h.pl && typeof h.pl==='object'
    && Object.values(h.pl).every(v=>Array.isArray(v) && (v.length===10 || v.length===19 || v.length===28) && typeof v[0]==='string')
    && Object.values(h.clubs).every(v=>Array.isArray(v) && v.length===2 && v.every(x=>typeof x==='string'))
    && Object.values(h.comps).every(v=>Array.isArray(v) && v.length===2 && v.every(x=>typeof x==='string'))
    && (!h.w || (Array.isArray(h.w) && h.w.every(Number.isInteger)))
    && (!h.loan || (typeof h.loan==='object' && Object.values(h.loan).every(Number.isInteger)))
    && (!h.youth || (typeof h.youth==='object' && Object.values(h.youth).every(Number.isInteger)))
    && (!h.dev || (typeof h.dev==='object' && Object.values(h.dev).every(v=>typeof v==='string' && /^[0-9a-f]{112}$/.test(v))))
    && (!h.ts || (typeof h.ts==='object' && Object.values(h.ts).every(v=>Array.isArray(v) && v.length===3 && v.every(x=>typeof x==='number'))))
    && (!h.sc || (typeof h.sc==='object' && Object.values(h.sc).every(v=>Array.isArray(v) && (v.length===10 || v.length===11) && typeof v[4]==='string' && v[4].length===POS_KEYS.length && typeof v[5]==='string' && v[5].length===ATT_KEYS.length)));
}

function buildHub(h){
  const X = {season:h.season, club:h.club};
  X.clubs = new Map(Object.entries(h.clubs).map(([k,v])=>[+k, v]));
  X.comps = new Map(Object.entries(h.comps).map(([k,v])=>[+k, v]));
  X.fx = h.fx.map(a=>{
    const goals = []; for(let k=0; k+3<a[8].length; k+=4) goals.push({min:a[8][k], side:a[8][k+1], sc:a[8][k+2], as:a[8][k+3]});
    return {comp:a[0], home:a[1], away:a[2], yr:a[3], day:a[4], t:a[3]*400+a[4], played:!!a[5], hg:a[6], ag:a[7], goals};
  }).sort((a,b)=>a.t-b.t);
  X.sc = new Map(Object.entries(h.sc || {}).map(([k,v])=>[+k, {dd:v[0], dy:v[1], ca:v[2], pa:v[3], pos:v[4], att:v[5], youth:v[6]===1, onLoan:v[6]===2, value:v[7], wage:v[8], pers:typeof v[9]==='string' && v[9].length===8 ? v[9] : '', ht:v[10]||0}]));
  X.pl = new Map(Object.entries(h.pl).map(([k,v])=>[+k, {pid:+k, name:v[0], club:v[1], apps:v[2], subs:v[3], mins:v[4], goals:v[5], assists:v[6], xg:v[7], xa:v[8], avg:v[9]<0 ? null : v[9],
    shots:v[10]||0, sot:v[11]||0, passA:v[12]||0, passC:v[13]||0, tklW:v[14]||0, drb:v[15]||0, fouls:v[16]||0, pom:v[17]||0, yel:v[18]||0,
    x2:v.length>=28, tklA:v[19]||0, hdrW:v[20]||0, kp:v[21]||0, ktk:v[22]||0, khd:v[23]||0, int:v[24]||0, blk:v[25]||0, clr:v[26]||0, prog:v[27]||0}]));
  /* men's or women's football: the save flags each woman; women's clubs count as playing when their players have minutes */
  X.women = new Set(Array.isArray(h.w) ? h.w : []); X.hasSex = Array.isArray(h.w);
  X.loan = new Map(Object.entries(h.loan || {}).map(([k,v])=>[+k, v]));
  X.youthTeam = new Map(Object.entries(h.youth || {}).map(([k,v])=>[+k, v]));
  X.dev = new Map(Object.entries(h.dev || {}).map(([k,v])=>[+k, v]));
  X.ts = new Map(Object.entries(h.ts || {}).map(([k,v])=>[+k, v]));
  X.activeW = new Set(); X.pl.forEach(p=>{ if(X.women.has(p.pid) && p.mins>0 && p.club>=0) X.activeW.add(p.club); });
  /* a competition counts as a league when every team can meet every other (enough fixtures for a round robin) */
  X.info = new Map();
  X.fx.forEach(f=>{
    let c = X.info.get(f.comp); if(!c){ c = {teams:new Set(), n:0, played:0}; X.info.set(f.comp, c); }
    c.teams.add(f.home); c.teams.add(f.away); c.n++; if(f.played) c.played++;
  });
  X.info.forEach(c=>{
    const t = c.teams.size, named = [...c.teams].filter(id=>X.clubs.has(id)).length;
    c.named = named/t; c.league = t>=6 && c.n >= t*(t-1)/2 && c.named>=.8;
  });
  X.leagueOf = new Map();
  const best = new Map();
  X.fx.forEach(f=>{ const c = X.info.get(f.comp); if(!c.league) return;
    [f.home, f.away].forEach(t=>{ const k = t+'|'+f.comp; best.set(k, (best.get(k)||0)+1); }); });
  best.forEach((n,k)=>{ const [t, comp] = k.split('|').map(Number); const cur = X.leagueOf.get(t); if(!cur || n>cur.n) X.leagueOf.set(t, {comp, n}); });
  X.leagueOf.forEach((v,k)=>X.leagueOf.set(k, v.comp));
  /* clubs playing competitive matches in this save (friendlies don't count) */
  X.active = new Set();
  X.fx.forEach(f=>{ const n = (X.comps.get(f.comp) || [''])[0]; if(/friendly|testimonial/i.test(n)) return; X.active.add(f.home); X.active.add(f.away); });
  const lastPlayed = X.fx.filter(f=>f.played).pop();
  X.today = lastPlayed ? new Date(lastPlayed.yr, 0, lastPlayed.day) : null;
  return X;
}
const clubShort = id => (HB.clubs.get(id) || ['', 'Unknown team'])[1];
/* ---- men's / women's switch, shared by the Data hub and Scouting ---- */
const SEX_KEY = 'half-space-sex';
const SEX = {v:(()=>{ try{ return localStorage.getItem(SEX_KEY)==='w' ? 'w' : 'm'; }catch(e){ return 'm'; } })()};
const sexOf = pid => HB && HB.women && HB.women.has(pid) ? 'w' : 'm';
const sexOk = pid => !HB.hasSex || sexOf(pid)===SEX.v;
const sexSwitch = () => HB.hasSex ? `<div class="field"><span>Football</span><div class="seg sexseg" role="group" aria-label="Men's or women's football">${[['m','Men'],['w','Women']].map(([k,l])=>`<button type="button" data-sex="${k}" aria-pressed="${SEX.v===k}">${l}</button>`).join('')}</div></div>` : '';
function wireSex(host, redraw){
  host.querySelectorAll('[data-sex]').forEach(b=>b.addEventListener('click', ()=>{
    if(SEX.v===b.dataset.sex) return; SEX.v = b.dataset.sex; try{ localStorage.setItem(SEX_KEY, SEX.v); }catch(e){}
    hubState.shown = 50; hubState.club = ''; if(typeof scState!=='undefined'){ scState.shown = 50; if(SEX.v==='w') scState.league = 'all'; } redraw(); }));
}
const clubLong = id => (HB.clubs.get(id) || ['Unknown team', ''])[0];
const compShort = idx => (HB.comps.get(idx) || ['', 'Unknown competition'])[1];
const compLong = idx => (HB.comps.get(idx) || ['Unknown competition', ''])[0];
const fxDate = f => new Date(f.yr, 0, f.day);   /* the save counts days from 1 */
const fmtDate = f => fxDate(f).toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'});
const ordinal = n => n + (n%100>=11 && n%100<=13 ? 'th' : ['th','st','nd','rd'][n%10] || 'th');
const seasonLabel = () => `${HB.season}/${String((HB.season+1)%100).padStart(2,'0')}`;
const pName = pid => { const p = HB.pl.get(pid); return p ? p.name : 'Unknown player'; };
function resultFor(f, club){
  const home = f.home===club, gf = home ? f.hg : f.ag, ga = home ? f.ag : f.hg;
  return {home, gf, ga, opp: home ? f.away : f.home, r: gf>ga ? 'W' : gf<ga ? 'L' : 'D'};
}
function leagueTable(comp, upto=Infinity){
  const rows = new Map();
  HB.info.get(comp).teams.forEach(t=>rows.set(t, {club:t, p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0, form:[]}));
  HB.fx.forEach(f=>{
    if(f.comp!==comp || !f.played || f.t>upto) return;
    [[f.home, f.hg, f.ag], [f.away, f.ag, f.hg]].forEach(([t, gf, ga])=>{
      const r = rows.get(t); r.p++; r.gf += gf; r.ga += ga;
      if(gf>ga){ r.w++; r.pts += 3; r.form.push('W'); } else if(gf===ga){ r.d++; r.pts++; r.form.push('D'); } else { r.l++; r.form.push('L'); }
    });
  });
  return [...rows.values()].sort((a,b)=>b.pts-a.pts || (b.gf-b.ga)-(a.gf-a.ga) || b.gf-a.gf || clubShort(a.club).localeCompare(clubShort(b.club)));
}
function splitRecord(list, club){
  const r = {p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0};
  list.forEach(f=>{ const x = resultFor(f, club); r.p++; r.gf += x.gf; r.ga += x.ga; if(x.r==='W'){ r.w++; r.pts += 3; } else if(x.r==='D'){ r.d++; r.pts++; } else r.l++; });
  return r;
}
const formChips = form => `<span class="form">${form.slice(-5).map(x=>`<i class="fr ${x}" title="${x==='W'?'Win':x==='D'?'Draw':'Loss'}">${x}</i>`).join('')}</span>`;
const signed = (v, dp) => `${v>0 ? '+' : v<0 ? '−' : ''}${Math.abs(v).toFixed(dp)}`;

/* ---- shared chart pieces (inline SVG, hover tooltip) ---- */
const tipEl = () => document.getElementById('tip');
function showTip(e, html){ const t = tipEl(); t.innerHTML = html; t.hidden = false; const r = t.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY + 14; if(x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if(y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
  t.style.left = x + 'px'; t.style.top = y + 'px'; }
const hideTip = () => { tipEl().hidden = true; };
function niceStep(v){ const p = Math.pow(10, Math.floor(Math.log10(v))), n = v/p; return (n<=1 ? 1 : n<=2 ? 2 : n<=2.5 ? 2.5 : n<=5 ? 5 : 10)*p; }
/* axis: a max that is a whole number of round steps */
function scale(v, n=4){ v = Math.max(v, 1e-9); const st = niceStep(v/n); return {max:Math.ceil(v/st - 1e-9)*st, step:st}; }
function stepTicks(sc){ const out = []; for(let v=0; v<=sc.max+1e-9; v+=sc.step) out.push(Math.round(v*1000)/1000); return out; }
function niceMax(v){ if(v<=0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v/p; return (n<=1 ? 1 : n<=2 ? 2 : n<=2.5 ? 2.5 : n<=5 ? 5 : 10)*p; }
function ticks(max, n=4){ const out = []; for(let k=0;k<=n;k++) out.push(max*k/n); return out; }
const fmtTick = v => Number.isInteger(v) ? String(v) : String(Math.round(v*100)/100);

/* Points race: every club's cumulative points by match played; yours highlighted */
function pointsRace(comp){
  const W = 640, Hh = 300, m = {l:34, r:16, t:12, b:30};
  const series = new Map();
  HB.info.get(comp).teams.forEach(t=>series.set(t, [0]));
  HB.fx.forEach(f=>{ if(f.comp!==comp || !f.played) return;
    [[f.home, f.hg, f.ag], [f.away, f.ag, f.hg]].forEach(([t, gf, ga])=>{ const s = series.get(t); s.push(s[s.length-1] + (gf>ga ? 3 : gf===ga ? 1 : 0)); }); });
  const maxP = Math.max(...[...series.values()].map(s=>s.length-1)), sc = scale(Math.max(3, ...[...series.values()].map(s=>s[s.length-1]))), maxY = sc.max;
  if(maxP<1) return '<p class="empty">No league matches played yet.</p>';
  const x = i => m.l + (W-m.l-m.r)*i/maxP, y = v => m.t + (Hh-m.t-m.b)*(1-v/maxY);
  const path = s => s.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const grid = stepTicks(sc).map(v=>`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${m.l-6}" y="${y(v)+4}" text-anchor="end">${fmtTick(v)}</text>`).join('');
  const xt = Array.from({length:maxP+1},(_,i)=>i).filter(i=>i%Math.max(1,Math.ceil(maxP/7))===0 || i===maxP)
    .map(i=>`<text class="tk" x="${x(i)}" y="${Hh-m.b+18}" text-anchor="middle">${i}</text>`).join('');
  const others = [...series].filter(([t])=>t!==HB.club).map(([t,s])=>`<path class="ctx" d="${path(s)}"/>`).join('');
  const mine = series.get(HB.club);
  const last = mine ? `<text class="dl" x="${x(mine.length-1)-6}" y="${y(mine[mine.length-1])-8}" text-anchor="end">${esc(clubShort(HB.club))} ${mine[mine.length-1]}</text>` : '';
  const id = 'pr' + comp;
  HB['_'+id] = {series, maxP, x, m, W};
  return `<svg class="chart" id="${id}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Cumulative points by match played for every club in the league">
    ${grid}<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${Hh-m.b}" y2="${Hh-m.b}"/>${xt}
    <text class="tk" x="${(W+m.l)/2}" y="${Hh-2}" text-anchor="middle">Matches played</text>
    ${others}${mine ? `<path class="s1l" d="${path(mine)}"/>` : ''}${last}<line class="xh" y1="${m.t}" y2="${Hh-m.b}" x1="${m.l}" x2="${m.l}" opacity="0"/>
    <rect class="hit" x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${Hh-m.t-m.b}"/></svg>`;
}
function wirePointsRace(comp){
  const svg = document.getElementById('pr'+comp); if(!svg) return;
  const d = HB['_pr'+comp], xh = svg.querySelector('.xh');
  svg.querySelector('.hit').addEventListener('mousemove', e=>{
    const r = svg.getBoundingClientRect(), sx = (e.clientX - r.left) * d.W / r.width;
    const i = Math.max(0, Math.min(d.maxP, Math.round((sx - d.m.l) / ((d.W - d.m.l - d.m.r)/d.maxP))));
    xh.setAttribute('x1', d.x(i)); xh.setAttribute('x2', d.x(i)); xh.setAttribute('opacity', 1);
    const at = [...d.series].filter(([,s])=>s.length>i).map(([t,s])=>[t, s[i]]).sort((a,b)=>b[1]-a[1]);
    const me = at.find(([t])=>t===HB.club);
    showTip(e, `<b>After ${i} match${i===1?'':'es'}</b>${me ? `<div><i class="sw s1"></i>${esc(clubShort(HB.club))}: ${me[1]} pts</div>` : ''}${at.filter(([t])=>t!==HB.club).slice(0,4).map(([t,v])=>`<div class="muted">${esc(clubShort(t))}: ${v}</div>`).join('')}`);
  });
  svg.querySelector('.hit').addEventListener('mouseleave', ()=>{ hideTip(); xh.setAttribute('opacity', 0); });
}
/* League position after each of your league matches */
function positionChart(comp){
  const mine = HB.fx.filter(f=>f.comp===comp && f.played && (f.home===HB.club || f.away===HB.club));
  if(mine.length<2) return '<p class="empty">Needs at least two league matches.</p>';
  const n = HB.info.get(comp).teams.size, W = 640, Hh = 240, m = {l:34, r:16, t:14, b:30};
  const pts = mine.map((f,i)=>{ const tab = leagueTable(comp, f.t); return {i:i+1, pos:tab.findIndex(r=>r.club===HB.club)+1, f}; });
  const x = i => m.l + (W-m.l-m.r)*(i-1)/Math.max(1, mine.length-1), y = p => m.t + (Hh-m.t-m.b)*(p-1)/Math.max(1, n-1);
  const yt = [1, Math.round(n/4), Math.round(n/2), Math.round(3*n/4), n].filter((v,k,a)=>a.indexOf(v)===k);
  const grid = yt.map(p=>`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y(p)}" y2="${y(p)}"/><text class="tk" x="${m.l-6}" y="${y(p)+4}" text-anchor="end">${p}</text>`).join('');
  const xt = pts.filter((p,k)=>k%Math.max(1,Math.ceil(pts.length/7))===0 || k===pts.length-1).map(p=>`<text class="tk" x="${x(p.i)}" y="${Hh-m.b+18}" text-anchor="middle">${p.i}</text>`).join('');
  const line = pts.map((p,k)=>`${k?'L':'M'}${x(p.i).toFixed(1)},${y(p.pos).toFixed(1)}`).join('');
  const dots = pts.map((p,k)=>{ const r = resultFor(p.f, HB.club);
    return `<circle class="s1d" cx="${x(p.i)}" cy="${y(p.pos)}" r="4.5" data-k="${k}"/><circle class="hitd" cx="${x(p.i)}" cy="${y(p.pos)}" r="12" data-k="${k}" data-tip="${esc(`<b>${ordinal(p.pos)}</b> after match ${p.i}<div class="muted">${r.home?'vs':'at'} ${esc(clubShort(r.opp))}, ${r.r} ${r.gf}–${r.ga}</div>`)}"/>`; }).join('');
  const lp = pts[pts.length-1];
  return `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="League position after each match">
    ${grid}${xt}<text class="tk" x="${(W+m.l)/2}" y="${Hh-2}" text-anchor="middle">League match</text>
    <path class="s1l" d="${line}"/>${dots}<text class="dl" x="${x(lp.i)-8}" y="${y(lp.pos)-10}" text-anchor="end">${ordinal(lp.pos)}</text></svg>`;
}
/* Goals scored and conceded in each 15-minute period, all competitions */
function goalsByPeriod(list){
  const B = ['1–15','16–30','31–45','46–60','61–75','76–90+'], fo = Array(6).fill(0), ag = Array(6).fill(0);
  list.forEach(f=>{ const mySide = f.home===HB.club ? 0 : 1;
    f.goals.forEach(g=>{ const b = Math.min(5, Math.max(0, Math.ceil(g.min/15)-1)); (g.side===mySide ? fo : ag)[b]++; }); });
  const W = 640, Hh = 240, m = {l:30, r:10, t:18, b:30}, sc = scale(Math.max(2, ...fo, ...ag), 2), maxY = sc.max;
  const gw = (W-m.l-m.r)/6, bw = Math.min(26, (gw-14)/2), y = v => m.t + (Hh-m.t-m.b)*(1-v/maxY), base = Hh-m.b;
  const bar = (cx, v, cls, lbl) => { if(!v) return `<text class="vl" x="${cx}" y="${base-4}" text-anchor="middle">0</text>`;
    const top = y(v), h = base-top, r = Math.min(4, h);
    return `<path class="${cls}" d="M${cx-bw/2},${base}V${top+r}Q${cx-bw/2},${top} ${cx-bw/2+r},${top}H${cx+bw/2-r}Q${cx+bw/2},${top} ${cx+bw/2},${top+r}V${base}Z" data-tip="${esc(lbl)}"/><text class="vl" x="${cx}" y="${top-4}" text-anchor="middle">${v}</text>`; };
  const grid = stepTicks(sc).map(v=>`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${m.l-6}" y="${y(v)+4}" text-anchor="end">${fmtTick(v)}</text>`).join('');
  const bars = B.map((b,k)=>{ const cx = m.l + gw*k + gw/2;
    return bar(cx-bw/2-1, fo[k], 's1f', `<b>${b} min</b><div><i class="sw s1"></i>Scored: ${fo[k]}</div>`) + bar(cx+bw/2+1, ag[k], 's2f', `<b>${b} min</b><div><i class="sw s2"></i>Conceded: ${ag[k]}</div>`)
      + `<text class="tk" x="${cx}" y="${base+18}" text-anchor="middle">${b}</text>`; }).join('');
  return `<div class="legend-row"><span><i class="sw s1"></i>Scored</span><span><i class="sw s2"></i>Conceded</span></div>
    <svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Goals scored and conceded by 15-minute period">${grid}<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${base}" y2="${base}"/>${bars}</svg>`;
}
/* Every club in the league: goals scored v conceded per game */
function scatterChart(rows){
  const W = 640, Hh = 320, m = {l:56, r:16, t:14, b:40};
  const pts = rows.filter(r=>r.p).map(r=>({club:r.club, x:r.gf/r.p, y:r.ga/r.p, r}));
  if(!pts.length) return '';
  const sx = scale(Math.max(...pts.map(p=>p.x))), sy = scale(Math.max(...pts.map(p=>p.y))), mx = sx.max, my = sy.max;
  const x = v => m.l + (W-m.l-m.r)*v/mx, y = v => m.t + (Hh-m.t-m.b)*(1-v/my);
  const grid = stepTicks(sy).map(v=>`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${m.l-6}" y="${y(v)+4}" text-anchor="end">${fmtTick(v)}</text>`).join('')
    + stepTicks(sx).map(v=>`<text class="tk" x="${x(v)}" y="${Hh-m.b+16}" text-anchor="middle">${fmtTick(v)}</text>`).join('');
  const dot = p => { const me = p.club===HB.club;
    return `<circle class="${me ? 's1d big' : 'ctxd'}" cx="${x(p.x)}" cy="${y(p.y)}" r="${me ? 6 : 5}"/><circle class="hitd" cx="${x(p.x)}" cy="${y(p.y)}" r="11" data-tip="${esc(`<b>${esc(clubShort(p.club))}</b><div class="muted">Scored ${p.x.toFixed(2)} a game</div><div class="muted">Conceded ${p.y.toFixed(2)} a game</div>`)}"/>`; };
  const me = pts.find(p=>p.club===HB.club);
  return `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Goals scored and conceded per game for every club in the league">
    ${grid}<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${Hh-m.b}" y2="${Hh-m.b}"/>
    <text class="tk" x="${(W+m.l)/2}" y="${Hh-4}" text-anchor="middle">Goals scored per game →</text>
    <text class="tk" transform="translate(14 ${(Hh-m.b+m.t)/2}) rotate(-90)" text-anchor="middle">Goals conceded per game →</text>
    ${pts.filter(p=>p.club!==HB.club).map(dot).join('')}${me ? dot(me) + `<text class="dl" x="${x(me.x) + (x(me.x) > W*.7 ? -10 : 10)}" y="${y(me.y)+4}" text-anchor="${x(me.x) > W*.7 ? 'end' : 'start'}">${esc(clubShort(HB.club))}</text>` : ''}</svg>`;
}
/* Your top goal contributors: goals and assists, stacked */
function contributions(players){
  const top = players.filter(p=>p.goals+p.assists>0).sort((a,b)=>(b.goals+b.assists)-(a.goals+a.assists) || b.goals-a.goals).slice(0,10);
  if(!top.length) return '<p class="empty">No goals or assists yet.</p>';
  const W = 640, rowH = 26, m = {l:150, r:40, t:6, b:6}, Hh = m.t + m.b + rowH*top.length, mx = Math.max(...top.map(p=>p.goals+p.assists));
  const sx = v => (W-m.l-m.r)*v/mx;
  const rows = top.map((p,k)=>{ const yy = m.t + rowH*k, bh = 14, cy = yy + (rowH-bh)/2, gw = sx(p.goals), aw = sx(p.assists);
    const seg = (x0, w, cls, roundEnd) => w<=0 ? '' : roundEnd
      ? `<path class="${cls}" d="M${x0},${cy}H${x0+w-Math.min(4,w)}Q${x0+w},${cy} ${x0+w},${cy+Math.min(4,w)}V${cy+bh-Math.min(4,w)}Q${x0+w},${cy+bh} ${x0+w-Math.min(4,w)},${cy+bh}H${x0}Z"/>`
      : `<rect class="${cls}" x="${x0}" y="${cy}" width="${w}" height="${bh}"/>`;
    const gap = p.goals && p.assists ? 2 : 0;
    return `<text class="tk nm" x="${m.l-8}" y="${cy+11}" text-anchor="end">${esc(p.name)}</text>
      ${seg(m.l, Math.max(0, gw-gap/2), 's1f', !p.assists)}${seg(m.l+gw+gap/2, Math.max(0, aw-gap/2), 's2f', true)}
      <text class="vl" x="${m.l+gw+aw+6}" y="${cy+11}">${p.goals+p.assists}</text>
      <rect class="hitr" x="0" y="${yy}" width="${W}" height="${rowH}" data-tip="${esc(`<b>${esc(p.name)}</b><div><i class="sw s1"></i>Goals: ${p.goals}</div><div><i class="sw s2"></i>Assists: ${p.assists}</div>`)}"/>`; }).join('');
  return `<div class="legend-row"><span><i class="sw s1"></i>Goals</span><span><i class="sw s2"></i>Assists</span></div>
    <svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Goals and assists by player">${rows}</svg>`;
}
function wireTips(root){
  root.querySelectorAll('[data-tip]').forEach(el=>{
    el.addEventListener('mousemove', e=>showTip(e, el.dataset.tip));
    el.addEventListener('mouseleave', hideTip);
  });
}

/* ---- table helpers ---- */
function tableHTML(cols, rows, opts={}){
  const sort = opts.sort, id = opts.id;
  if(id) cols = visCols(id, cols);
  return `<div class="tblwrap"><table class="st"><thead${id ? ` data-cols="${id}" title="Right-click to choose columns"` : ''}><tr>${cols.map(c=>`<th scope="col"${c.txt?' class="txt"':''}${sort ? ` aria-sort="${c.k===sort.k ? (sort.d>0?'ascending':'descending') : 'none'}"` : ''}>${sort && c.k ? `<button data-k="${c.k}">${esc(c.h)}</button>` : `<span class="th">${esc(c.h)}</span>`}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr${opts.rowClass ? ` class="${opts.rowClass(r)}"` : ''}>${cols.map((c,ci)=>{ const v = c.f(r); return ci===0 ? `<th scope="row"${c.txt?' class="txt"':''}>${v}</th>` : `<td${c.txt?' class="txt"':''}>${v}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const LEAGUE_COLS = [
  {h:'#', f:r=>r.pos}, {h:'Club', txt:true, f:r=>esc(clubShort(r.club))}, {h:'P', f:r=>r.p}, {h:'W', f:r=>r.w}, {h:'D', f:r=>r.d}, {h:'L', f:r=>r.l},
  {h:'GF', f:r=>r.gf}, {h:'GA', f:r=>r.ga}, {h:'GD', f:r=>signed(r.gf-r.ga, 0)}, {h:'Pts', f:r=>`<b>${r.pts}</b>`}, {h:'Form', txt:true, f:r=>formChips(r.form)},
];
function leagueTableHTML(comp){
  const rows = leagueTable(comp).map((r,k)=>Object.assign(r, {pos:k+1}));
  return tableHTML(LEAGUE_COLS, rows, {id:'league', rowClass:r=>r.club===HB.club ? 'on' : ''});
}
function resultRow(f, club){
  const x = resultFor(f, club);
  const mine = f.goals.filter(g=>g.side===(x.home ? 0 : 1));
  const by = new Map(); mine.forEach(g=>{ const p = HB.pl.get(g.sc); const og = p && p.club===x.opp; const k = og ? `${pName(g.sc)} (og)` : pName(g.sc); by.set(k, (by.get(k)||[]).concat(g.min+'′')); });
  return `<li><span class="rd">${esc(fmtDate(f))}</span><span class="rc">${esc(compShort(f.comp))}</span>
    <span class="ro">${x.home ? '' : '<em>at</em> '}${esc(clubShort(x.opp))}</span>
    <span class="rs"><i class="fr ${x.r}">${x.r}</i><b>${x.gf}–${x.ga}</b></span>
    ${by.size ? `<span class="rg">${[...by].map(([n,m])=>`${esc(n)} ${m.join(', ')}`).join(' · ')}</span>` : ''}</li>`;
}
function fixtureRow(f, club){
  const home = f.home===club;
  return `<li><span class="rd">${esc(fmtDate(f))}</span><span class="rc">${esc(compShort(f.comp))}</span><span class="ro">${home ? '' : '<em>at</em> '}${esc(clubShort(home ? f.away : f.home))}</span></li>`;
}
function emptyHub(where){
  return `<section class="card empty-card"><span class="lbl">${where}</span>
    <p class="empty">Load your save to fill this in. It reads every fixture, result and scorer this season, the league tables, and season figures for every player in the save.</p>
    <label class="btn file solid">Choose save file (.fm)<input type="file" class="hubIn" accept=".fm"></label>
    <p class="small" data-hubstatus></p></section>`;
}

/* ---- Team view ---- */
let teamTab = 'results';
function renderTeam(){
  const host = $('#teamView');
  if(!HB){ host.innerHTML = emptyHub('Team'); wireHubInputs(host); return; }
  const club = HB.club, lg = HB.leagueOf.get(club);
  const mineAll = HB.fx.filter(f=>f.home===club || f.away===club);
  const played = mineAll.filter(f=>f.played), upcoming = mineAll.filter(f=>!f.played);
  const last = played[played.length-1];
  const tab = lg!==undefined ? leagueTable(lg) : [];
  const me = tab.find(r=>r.club===club), pos = tab.indexOf(me)+1;
  const all = splitRecord(played, club);
  const lgPlayed = played.filter(f=>f.comp===lg);
  const home = splitRecord(lgPlayed.filter(f=>f.home===club), club), away = splitRecord(lgPlayed.filter(f=>f.away===club), club);
  const byComp = [...new Set(played.map(f=>f.comp))].map(c=>({comp:c, ...splitRecord(played.filter(f=>f.comp===c), club)}));
  const kpi = (l, v, s) => `<div><dt>${l}</dt><dd>${v}${s ? `<small>${s}</small>` : ''}</dd></div>`;
  const rec = r => `${r.w}–${r.d}–${r.l}`;
  const squad = [...HB.pl.values()].filter(p=>p.club===club);
  /* Team vs league, all from this season's league fixtures */
  const cs = new Map(), fts = new Map();
  HB.fx.forEach(f=>{ if(f.comp!==lg || !f.played) return;
    if(f.ag===0) cs.set(f.home, (cs.get(f.home)||0)+1); if(f.hg===0) cs.set(f.away, (cs.get(f.away)||0)+1);
    if(f.hg===0) fts.set(f.home, (fts.get(f.home)||0)+1); if(f.ag===0) fts.set(f.away, (fts.get(f.away)||0)+1); });
  const vs = tab.map((r,k)=>Object.assign({}, r, {pos:k+1, cs:cs.get(r.club)||0, fts:fts.get(r.club)||0}));
  const rank = (key, dir) => { const s = vs.filter(r=>r.p).slice().sort((a,b)=>dir*(a[key]-b[key])); return s.findIndex(r=>r.club===club)+1; };
  vs.forEach(r=>{ r.gfpg = r.p ? r.gf/r.p : 0; r.gapg = r.p ? r.ga/r.p : 0; r.ppg = r.p ? r.pts/r.p : 0; r.winp = r.p ? r.w/r.p*100 : 0; });
  const VS_COLS = [{h:'#', f:r=>r.pos}, {h:'Club', txt:true, f:r=>esc(clubShort(r.club))}, {h:'Pts/g', f:r=>r.ppg.toFixed(2)},
    {h:'Win %', f:r=>r.winp.toFixed(0)}, {h:'GF/g', f:r=>r.gfpg.toFixed(2)}, {h:'GA/g', f:r=>r.gapg.toFixed(2)},
    {h:'Clean sheets', f:r=>r.cs}, {h:'Failed to score', f:r=>r.fts}];
  host.innerHTML = `
    <section class="card span12 head">
      <div class="head-t"><span class="lbl">Team · ${esc(seasonLabel())}</span><h2>${esc(clubLong(club))}</h2>
        <p class="sub">${lg!==undefined ? esc(compLong(lg)) + ' · ' : ''}${last ? `up to ${esc(fmtDate(last))}` : 'no matches played yet'}</p></div>
      <dl class="kpis">
        ${me ? kpi('League position', ordinal(pos), `of ${tab.length}`) + kpi('Points', me.pts, `${(me.pts/Math.max(1,me.p)).toFixed(2)} a game`) + kpi('League record', rec(me), `${me.p} played`) + kpi('Goals', `${me.gf}–${me.ga}`, `${signed(me.gf-me.ga,0)} difference`) + kpi('Form', formChips(me.form), 'last 5 league') : ''}
        ${kpi('All competitions', rec(all), `${all.p} played · ${all.gf}–${all.ga}`)}
      </dl>
    </section>
    ${nextMatchHTML()}
    ${tacticReport()}
    ${projectionHTML(lg)}
    ${devTeamHTML()}
    ${youthDevHTML()}
    ${lg!==undefined ? `<section class="card span7"><div class="sec-h"><span class="lbl">${esc(compShort(lg))} table</span><span class="sub">Points, then goal difference, then goals scored</span></div>${leagueTableHTML(lg)}</section>` : ''}
    <section class="card span5 res">
      <div class="sec-h"><span class="lbl">Matches</span><div class="seg sm" id="resTabs"><button data-t="results" aria-selected="${teamTab==='results'}">Results (${played.length})</button><button data-t="fixtures" aria-selected="${teamTab==='fixtures'}">Fixtures (${upcoming.length})</button></div></div>
      <ul class="results">${teamTab==='results' ? played.slice().reverse().map(f=>resultRow(f, club)).join('') : upcoming.map(f=>fixtureRow(f, club)).join('') || '<li class="empty">Nothing scheduled.</li>'}</ul>
    </section>
    ${lg!==undefined ? `<section class="card span6"><div class="sec-h"><span class="lbl">Points race</span><span class="sub">Cumulative points, ${esc(compShort(lg))}</span></div>
      <div class="legend-row"><span><i class="sw s1"></i>${esc(clubShort(club))}</span><span><i class="sw ctx"></i>Other clubs</span></div>${pointsRace(lg)}</section>
    <section class="card span6"><div class="sec-h"><span class="lbl">League position</span><span class="sub">After each league match</span></div>${positionChart(lg)}</section>` : ''}
    ${plannerHTML()}
    ${squadCards()}
    <section class="card span6"><div class="sec-h"><span class="lbl">When the goals come</span><span class="sub">All competitions, by minute</span></div>${goalsByPeriod(played)}
      <p class="small">Uses the minute the save records for each goal, so first-half stoppage-time goals may land in 46–60.</p></section>
    <section class="card span6"><div class="sec-h"><span class="lbl">Splits</span></div>
      ${tableHTML([{h:'', txt:true, f:r=>esc(r.k)}, {h:'P', f:r=>r.p}, {h:'W', f:r=>r.w}, {h:'D', f:r=>r.d}, {h:'L', f:r=>r.l}, {h:'GF', f:r=>r.gf}, {h:'GA', f:r=>r.ga}, {h:'Pts/g', f:r=>r.p ? (r.pts/r.p).toFixed(2) : '–'}],
        [...(lg!==undefined ? [{k:'League · home', ...home}, {k:'League · away', ...away}] : []), ...byComp.map(c=>({k:compShort(c.comp), ...c})), {k:'All competitions', ...all}])}
    </section>
    ${lg!==undefined ? `<section class="card span6"><div class="sec-h"><span class="lbl">Team v the league</span><span class="sub">${esc(compShort(lg))}, per game</span></div>${scatterChart(vs)}
      <p class="small">You rank ${ordinal(rank('gfpg',-1))} for goals scored and ${ordinal(rank('gapg',1))} for goals conceded per game. Hover a dot for the club.</p></section>
    <section class="card span6"><div class="sec-h"><span class="lbl">League clubs compared</span></div>${tableHTML(VS_COLS, vs, {id:'vs', rowClass:r=>r.club===club ? 'on' : ''})}</section>` : ''}
    <section class="card span6"><div class="sec-h"><span class="lbl">Goal contributions</span><span class="sub">Top 10, all competitions</span></div>${contributions(squad)}</section>
    <section class="card span6" id="seasonSec"><div class="sec-h"><span class="lbl">Season stats</span><span class="sub" id="seasonSub"></span></div>
      <div class="tblwrap"><table class="st" id="seasonTbl"></table></div><p class="small" id="seasonNote"></p></section>`;
  host.querySelectorAll('#resTabs button').forEach(b=>b.addEventListener('click', ()=>{ teamTab = b.dataset.t; renderTeam(); }));
  if(lg!==undefined) wirePointsRace(lg);
  wireDevTeam(host); wireYouthDev(host);
  wireTips(host);
  renderSeason();
}

/* ---- Data hub view ---- */
const hubState = {comp:null, view:'table', scope:'league', club:'', min:450, q:'', sort:{k:'mins', d:-1}, shown:50, a:null, b:null};
const P_COLS = [
  {k:'name', h:'Player', txt:true, v:p=>p.name, f:p=>pLink(p.pid, p.name)},
  {k:'club', h:'Club', txt:true, v:p=>clubShort(p.club), f:p=>esc(clubShort(p.club))},
  {k:'apps', h:'Apps', v:p=>p.apps+p.subs, f:p=>`${p.apps}${p.subs ? ` (${p.subs})` : ''}`},
  {k:'mins', h:'Mins', v:p=>p.mins, f:p=>p.mins.toLocaleString('en-GB')},
  {k:'goals', h:'Gls', v:p=>p.goals, f:p=>p.goals},
  {k:'xg', h:'xG', v:p=>p.xg, f:p=>p.xg.toFixed(2)},
  {k:'gxg', h:'Gls − xG', v:p=>p.goals-p.xg, f:p=>{ const d = p.goals-p.xg; return `<b class="${d>=1?'hi':d<=-1?'lo':''}">${signed(d,2)}</b>`; }},
  {k:'assists', h:'Ast', v:p=>p.assists, f:p=>p.assists},
  {k:'xa', h:'xA', v:p=>p.xa, f:p=>p.xa.toFixed(2)},
  {k:'xg90', h:'xG /90', v:p=>p.mins ? p.xg*90/p.mins : 0, f:p=>p.mins ? (p.xg*90/p.mins).toFixed(2) : '–'},
  {k:'xa90', h:'xA /90', v:p=>p.mins ? p.xa*90/p.mins : 0, f:p=>p.mins ? (p.xa*90/p.mins).toFixed(2) : '–'},
  {k:'avg', h:'Av Rat', v:p=>p.avg===null ? -1 : p.avg, f:p=>p.avg===null ? '–' : p.avg.toFixed(2)},
  /* off until switched on from the header's right-click menu */
  ...[['shots','Shots',p=>p.shots], ['sot','On target',p=>p.sot], ['kp','Key passes',p=>p.kp,1], ['prog','Prog passes',p=>p.prog,1],
      ['drb','Dribbles',p=>p.drb], ['tklW','Tackles won',p=>p.tklW], ['int','Interceptions',p=>p.int,1], ['hdrW','Headers won',p=>p.hdrW,1],
      ['clr','Clearances',p=>p.clr,1], ['pom','PoM',p=>p.pom], ['yel','Yellows',p=>p.yel]]
    .map(([k,h,fn,x2])=>({k, h, off:1, v:p=>(x2 && !p.x2) ? -1 : fn(p), f:p=>(x2 && !p.x2) ? '–' : fn(p).toLocaleString('en-GB')})),
  {k:'passp', h:'Pass %', off:1, v:p=>p.passA ? p.passC/p.passA : -1, f:p=>p.passA ? (p.passC*100/p.passA).toFixed(1) : '–'},
];
function hubComps(){
  return [...HB.info].filter(([c,i])=>HB.comps.has(c) && i.named>=.8).map(([c,i])=>({c, i})).sort((a,b)=>(b.i.league-a.i.league) || compLong(a.c).localeCompare(compLong(b.c)));
}
function compScorers(comp){
  const g = new Map(), a = new Map();
  HB.fx.forEach(f=>{ if(f.comp!==comp || !f.played) return; f.goals.forEach(x=>{
    const team = x.side===0 ? f.home : f.away, p = HB.pl.get(x.sc);
    if(!(p && p.club===(x.side===0 ? f.away : f.home))) g.set(x.sc, (g.get(x.sc)||0)+1);
    if(x.as && x.as!==0xffffffff && HB.pl.has(x.as)) a.set(x.as, (a.get(x.as)||0)+1); }); });
  const top = m => [...m].filter(([pid])=>HB.pl.has(pid)).sort((x,y)=>y[1]-x[1]).slice(0,10);
  return {g:top(g), a:top(a)};
}
function renderHub(){
  const host = $('#hubView');
  if(!HB){ host.innerHTML = emptyHub('Data hub'); wireHubInputs(host); return; }
  const comps = hubComps();
  if(hubState.comp===null || !comps.some(x=>x.c===hubState.comp)) hubState.comp = HB.leagueOf.get(HB.club) ?? (comps[0] && comps[0].c);
  const comp = hubState.comp, info = HB.info.get(comp) || {league:false};
  /* a save from before any matches have no match reports, so no competition names or tables yet */
  if(!comps.length && hubState.scope==='league') hubState.scope = 'all';
  const opt = list => list.map(x=>`<option value="${x.c}"${x.c===comp?' selected':''}>${esc(compLong(x.c))}</option>`).join('');
  const views = [['table','Tables and results'],['players','Players'],['compare','Compare players']];
  let body = '';
  if(hubState.view==='table' && !comps.length){
    body = `<section class="card span12"><p class="empty">No competitions to show yet. Tables, results and fixtures come from the save's match reports, and this save doesn't have any yet. Players and Compare players still work.</p></section>`;
  } else if(hubState.view==='table'){
    const played = HB.fx.filter(f=>f.comp===comp && f.played), next = HB.fx.filter(f=>f.comp===comp && !f.played).slice(0,10);
    const sc = compScorers(comp);
    const lst = (rows, unit) => rows.length ? `<ol class="leaders">${rows.map(([pid,n])=>`<li><span>${esc(pName(pid))}<small>${esc(clubShort(HB.pl.get(pid).club))}</small></span><b>${n}</b></li>`).join('')}</ol>` : '<p class="empty">None yet.</p>';
    const match = f => `<li><span class="rd">${esc(fmtDate(f))}</span><span class="ro">${esc(clubShort(f.home))}</span><span class="rs"><b>${f.played ? `${f.hg}–${f.ag}` : 'v'}</b></span><span class="ro">${esc(clubShort(f.away))}</span></li>`;
    body = `${info.league ? `<section class="card span8"><div class="sec-h"><span class="lbl">${esc(compShort(comp))} table</span><span class="sub">Points, then goal difference, then goals scored</span></div>${leagueTableHTML(comp)}</section>` : ''}
      <section class="card span4"><div class="sec-h"><span class="lbl">Top scorers</span><span class="sub">This competition</span></div>${lst(sc.g)}
        <div class="sec-h" style="margin-top:6px"><span class="lbl">Top assists</span></div>${lst(sc.a)}</section>
      <section class="card span6"><div class="sec-h"><span class="lbl">Latest results</span></div><ul class="results fx">${played.slice(-12).reverse().map(match).join('') || '<li class="empty">No results yet.</li>'}</ul></section>
      <section class="card span6"><div class="sec-h"><span class="lbl">Next fixtures</span></div><ul class="results fx">${next.map(match).join('') || '<li class="empty">Nothing scheduled.</li>'}</ul></section>`;
  } else if(hubState.view==='players'){
    const st = hubState, leagues = comps.filter(x=>x.i.league);
    const women = HB.hasSex && SEX.v==='w';
    let list = [...HB.pl.values()].filter(p=>sexOk(p.pid));
    if(!women && st.scope!=='all'){ const lc = st.scope==='league' ? comp : +st.scope; list = list.filter(p=>HB.leagueOf.get(p.club)===lc); }
    const clubsIn = [...new Set(list.map(p=>p.club))].filter(c=>HB.clubs.has(c)).sort((a,b)=>clubShort(a).localeCompare(clubShort(b)));
    if(st.club!=='' && !clubsIn.includes(+st.club)) st.club = '';
    if(st.club!=='') list = list.filter(p=>p.club===+st.club);
    list = list.filter(p=>p.mins>=st.min);
    if(st.q){ const q = norm(st.q); list = list.filter(p=>norm(p.name).includes(q)); }
    const col = P_COLS.find(c=>c.k===st.sort.k) || P_COLS[3];
    list.sort((a,b)=>{ const x = col.v(a), y = col.v(b); return (typeof x==='string' ? x.localeCompare(y) : x-y)*st.sort.d || b.mins-a.mins; });
    const scopeName = women ? 'women\'s football' : st.scope==='all' ? 'every league' : st.scope==='league' ? compShort(comp) : compShort(+st.scope);
    body = `<section class="card span12"><div class="filters">${sexSwitch()}
        ${women ? '' : `<label class="field"><span>League</span><select id="hScope"><option value="league"${st.scope==='league'?' selected':''}>${esc(info.league ? compLong(comp) : 'The selected competition\'s league')}</option><option value="all"${st.scope==='all'?' selected':''}>All leagues</option>${leagues.filter(x=>x.c!==comp).map(x=>`<option value="${x.c}"${String(x.c)===st.scope?' selected':''}>${esc(compLong(x.c))}</option>`).join('')}</select></label>`}
        <label class="field"><span>Club</span><select id="hClub"><option value="">All clubs</option>${clubsIn.map(c=>`<option value="${c}"${String(c)===st.club?' selected':''}>${esc(clubShort(c))}</option>`).join('')}</select></label>
        <label class="field"><span>Minimum minutes</span><input type="number" id="hMin" min="0" step="90" value="${st.min}"></label>
        <label class="field grow"><span>Search</span><input type="text" id="hQ" value="${esc(st.q)}" placeholder="Player name"></label></div>
      <p class="small">${list.length.toLocaleString('en-GB')} players in ${esc(scopeName)}. Season totals across every competition, youth and reserve matches included. ${women ? 'The save keeps no women\'s fixtures or competition names, so there\'s no league filter here, and some players\' clubs can\'t be named (shown as Unknown team).' : 'A player\'s league is their current club\'s league.'}</p>
      ${tableHTML(P_COLS, list.slice(0, st.shown), {id:'hubPlayers', sort:st.sort, rowClass:p=>p.club===HB.club ? 'on' : ''})}
      ${list.length>st.shown ? `<button class="btn" id="hMore">Show ${Math.min(50, list.length-st.shown)} more</button>` : ''}</section>`;
  } else {
    body = compareHTML();
  }
  host.innerHTML = `<section class="card span12 hubbar">
      <label class="field"><span>Competition</span><select id="hComp"><optgroup label="Leagues">${opt(comps.filter(x=>x.i.league))}</optgroup><optgroup label="Cups and other competitions">${opt(comps.filter(x=>!x.i.league))}</optgroup></select></label>
      <div class="seg" role="tablist" id="hView">${views.map(([k,l])=>`<button role="tab" data-v="${k}" aria-selected="${hubState.view===k}">${l}</button>`).join('')}</div>
      <p class="small">${esc(seasonLabel())} season.${comps.length ? ` ${comps.length} competitions are in the save with names; others (mostly youth leagues) are left out.` : ''}</p></section>${body}`;
  $('#hComp').addEventListener('change', e=>{ hubState.comp = +e.target.value; hubState.shown = 50; renderHub(); });
  host.querySelectorAll('#hView button').forEach(b=>b.addEventListener('click', ()=>{ hubState.view = b.dataset.v; renderHub(); }));
  if(hubState.view==='players'){
    wireSex(host, renderHub);
    if($('#hScope')) $('#hScope').addEventListener('change', e=>{ hubState.scope = e.target.value; hubState.club = ''; hubState.shown = 50; renderHub(); });
    $('#hClub').addEventListener('change', e=>{ hubState.club = e.target.value; hubState.shown = 50; renderHub(); });
    $('#hMin').addEventListener('change', e=>{ hubState.min = Math.max(0, +e.target.value || 0); hubState.shown = 50; renderHub(); });
    const q = $('#hQ'); q.addEventListener('input', ()=>{ clearTimeout(q._t); q._t = setTimeout(()=>{ hubState.q = q.value; hubState.shown = 50; renderHub(); const n = $('#hQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); });
    const more = $('#hMore'); if(more) more.addEventListener('click', ()=>{ hubState.shown += 50; renderHub(); });
    host.querySelectorAll('thead button').forEach(b=>b.addEventListener('click', ()=>{ const k = b.dataset.k; hubState.sort = hubState.sort.k===k ? {k, d:-hubState.sort.d} : {k, d: k==='name'||k==='club' ? 1 : -1}; renderHub(); }));
  }
  if(hubState.view==='compare'){ wireCompare(host); wireSex(host, renderHub); }
  wireTips(host);
}
/* ---- player comparison ---- */
const CMP = [
  ['Appearances', p=>p.apps+p.subs, v=>String(v)], ['Minutes', p=>p.mins, v=>v.toLocaleString('en-GB')], ['Goals', p=>p.goals, v=>String(v)], ['xG', p=>p.xg, v=>v.toFixed(2)],
  ['Goals − xG', p=>p.goals-p.xg, v=>signed(v,2)], ['Assists', p=>p.assists, v=>String(v)], ['xA', p=>p.xa, v=>v.toFixed(2)],
  ['Goals per 90', p=>p.mins ? p.goals*90/p.mins : 0, v=>v.toFixed(2)], ['xG per 90', p=>p.mins ? p.xg*90/p.mins : 0, v=>v.toFixed(2)],
  ['Assists per 90', p=>p.mins ? p.assists*90/p.mins : 0, v=>v.toFixed(2)], ['xA per 90', p=>p.mins ? p.xa*90/p.mins : 0, v=>v.toFixed(2)],
  ['Shots on target per 90', p=>p.mins ? p.sot*90/p.mins : 0, v=>v.toFixed(2)], ['Dribbles per 90', p=>p.mins ? p.drb*90/p.mins : 0, v=>v.toFixed(2)],
  ['Key passes per 90', p=>p.mins ? p.kp*90/p.mins : 0, v=>v.toFixed(2), true], ['Progressive passes per 90', p=>p.mins ? p.prog*90/p.mins : 0, v=>v.toFixed(2), true],
  ['Passes completed per 90', p=>p.mins ? p.passC*90/p.mins : 0, v=>v.toFixed(1)], ['Pass completion', p=>p.passA ? p.passC/p.passA : 0, v=>v ? (v*100).toFixed(1)+'%' : '–'],
  ['Tackles won per 90', p=>p.mins ? p.tklW*90/p.mins : 0, v=>v.toFixed(2)], ['Tackle success', p=>p.tklA ? p.tklW/p.tklA : 0, v=>v ? (v*100).toFixed(1)+'%' : '–', true],
  ['Interceptions per 90', p=>p.mins ? p.int*90/p.mins : 0, v=>v.toFixed(2), true], ['Blocks per 90', p=>p.mins ? p.blk*90/p.mins : 0, v=>v.toFixed(2), true],
  ['Clearances per 90', p=>p.mins ? p.clr*90/p.mins : 0, v=>v.toFixed(2), true], ['Headers won per 90', p=>p.mins ? p.hdrW*90/p.mins : 0, v=>v.toFixed(2), true],
  ['Average rating', p=>p.avg===null ? 0 : p.avg, v=>v ? v.toFixed(2) : '–'],
];
function pickerHTML(slot){
  const p = hubState[slot] ? HB.pl.get(hubState[slot]) : null;
  return `<div class="picker" data-slot="${slot}"><label class="field"><span><i class="sw ${slot==='a'?'s1':'s2'}"></i>Player ${slot==='a'?'1':'2'}</span>
    <input type="text" class="pkIn" placeholder="Start typing a name" value="${p ? esc(p.name) : ''}" autocomplete="off"></label><ul class="sugg" hidden></ul>
    ${p ? `<p class="small">${esc(clubShort(p.club))}${HB.leagueOf.has(p.club) ? ` · ${esc(compShort(HB.leagueOf.get(p.club)))}` : ''}</p>` : ''}</div>`;
}
function compareHTML(){
  const a = hubState.a && HB.pl.get(hubState.a), b = hubState.b && HB.pl.get(hubState.b);
  let rows = '';
  if(a && b){
    rows = `<div class="cmp">${CMP.filter(r=>!r[3] || (a.x2 && b.x2)).map(([l, fn, fmt])=>{ const va = fn(a), vb = fn(b), mx = Math.max(Math.abs(va), Math.abs(vb)) || 1;
      const w = v => Math.max(0, v)/mx*100;
      return `<div class="cmp-r"><span class="cv ${va>vb?'lead':''}">${fmt(va)}</span><span class="cb l"><i class="s1f" style="width:${w(va)}%"></i></span><span class="cl">${l}</span><span class="cb"><i class="s2f" style="width:${w(vb)}%"></i></span><span class="cv ${vb>va?'lead':''}">${fmt(vb)}</span></div>`; }).join('')}</div>
      <p class="small">Season totals across all competitions. Bars compare the two players on each line; negative values (Goals − xG below zero) show no bar.</p>`;
  } else rows = '<p class="empty">Pick two players to compare them.</p>';
  return `<section class="card span12">${HB.hasSex ? `<div class="filters">${sexSwitch()}</div>` : ''}<div class="pickers">${pickerHTML('a')}${pickerHTML('b')}</div>${rows}</section>`;
}
function wireCompare(host){
  let all = null;
  host.querySelectorAll('.picker').forEach(pk=>{
    const slot = pk.dataset.slot, inp = pk.querySelector('.pkIn'), ul = pk.querySelector('.sugg');
    const show = () => {
      const q = norm(inp.value); if(q.length<2){ ul.hidden = true; return; }
      all = all || [...HB.pl.values()].filter(p=>sexOk(p.pid)).map(p=>[norm(p.name), p]);
      const hits = all.filter(([n])=>n.includes(q)).map(x=>x[1]).sort((x,y)=>y.mins-x.mins).slice(0,8);
      ul.innerHTML = hits.map(p=>`<li><button data-pid="${p.pid}">${esc(p.name)}<small>${esc(clubShort(p.club))} · ${p.mins.toLocaleString('en-GB')} mins</small></button></li>`).join('') || '<li class="empty">No match</li>';
      ul.hidden = false;
      ul.querySelectorAll('button').forEach(b=>b.addEventListener('mousedown', e=>{ e.preventDefault(); hubState[slot] = +b.dataset.pid; renderHub(); }));
    };
    inp.addEventListener('input', show); inp.addEventListener('focus', show);
    inp.addEventListener('blur', ()=>setTimeout(()=>{ ul.hidden = true; }, 150));
  });
  if(!hubState.a && !hubState.b){ /* start with your top scorer */ }
}
function wireHubInputs(host){
  host.querySelectorAll('.hubIn').forEach(i=>i.addEventListener('change', e=>{ const f = e.target.files[0]; e.target.value = ''; if(f) loadSave(f); }));
}
function hubStatus(text){ document.querySelectorAll('[data-hubstatus]').forEach(p=>{ p.textContent = text; }); }

/* ---- main tabs ---- */
function renderTab(){
  applyPrefs();      // club colours need the save's club list
  const t = S.tab || 'tactics';
  document.querySelectorAll('#mainTabs button').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.tab===t)));
  $('#tacticsView').hidden = t!=='tactics'; $('#teamView').hidden = t!=='team'; $('#hubView').hidden = t!=='hub'; $('#scoutView').hidden = t!=='scout';
  if(t==='tactics' && DOCK.panels.save) requestAnimationFrame(()=>dockLayout());
  document.querySelector('.top .acts').hidden = t!=='tactics';
  { const ev = $('#evid'), x = HB ? tacticEvidence() : ''; ev.textContent = x; ev.hidden = !x; }
  hideTip();
  if(t==='team') renderTeam(); else if(t==='hub') renderHub(); else if(t==='scout') renderScout();
}

/* FM personality from the hidden personality attributes and Determination (all 1-20). Checked in this order; the
   first that fits wins. Thresholds follow the published personality guides, adjusted where the game's labels for
   your squad disagreed (Resolute needs Pressure 14 or less; Perfectionist needs Professionalism 14+). */
const PERS_KEYS = ['adaptability','ambition','loyalty','pressure','professionalism','sportsmanship','temperament','controversy'];
const PERS_NAME = {adaptability:'Adaptability', ambition:'Ambition', loyalty:'Loyalty', pressure:'Pressure', professionalism:'Professionalism', sportsmanship:'Sportsmanship', temperament:'Temperament', controversy:'Controversy'};
const GOOD_PERS = ['Model Citizen','Model Professional','Perfectionist','Resolute','Professional','Fairly Professional','Iron Willed','Resilient','Spirited','Determined','Fairly Determined','Born Leader','Charismatic Leader','Leader'];
const BAD_PERS = ['Fickle','Mercenary','Unambitious','Unsporting','Slack','Temperamental','Spineless','Low Determination'];
function personality(p, det, lead, age){
  const am = p.ambition, lo = p.loyalty, pr = p.pressure, pf = p.professionalism, sp = p.sportsmanship, te = p.temperament;
  const adult = age===null || age>=23;
  if(det>=15 && lead>=15 && lo>=15 && pr>=15 && pf>=15 && sp>=15 && te>=15 && am>=10) return 'Model Citizen';
  if(pf>=20 && te>=10 && adult) return 'Model Professional';
  if(det>=15 && am>=15 && pf>=14 && te<=9) return 'Perfectionist';
  if(det>=15 && det<=17 && pr<=14 && pf>=15) return 'Resolute';
  if(pf>=18 && te>=10) return 'Professional';
  if(det<=14 && pf>=15) return 'Fairly Professional';
  if(adult && lead>=18 && sp>=18 && te>=18) return 'Charismatic Leader';
  if(adult && det>=18 && lead>=18) return 'Born Leader';
  if(adult && lead>=18) return 'Leader';
  if(det<=17 && pr>=15 && pf>=10 && pf<=17 && sp<=14 && te>=10) return 'Spirited';
  if(det<=17 && pr>=15 && pf<=17 && sp>=15 && te>=10) return 'Light-Hearted';
  if(det<=17 && pr>=15 && pf<=9 && sp<=14 && te>=10) return 'Jovial';
  if(det>=15 && det<=17 && pr>=18) return 'Iron Willed';
  if(det>=15 && det<=17 && pr>=15) return 'Resilient';
  if(det>=18 && am<=14) return 'Determined';
  if(det>=15 && det<=17 && pf<=14) return 'Fairly Determined';
  if(det<=17 && am>=18 && lo<=9) return 'Very Ambitious';
  if(det<=17 && am>=15 && lo<=6) return 'Mercenary';
  if(det<=17 && am>=15 && lo<=9) return 'Fickle';
  if(det<=14 && am>=15 && pf<=14) return 'Fairly Ambitious';
  if(det<=17 && am>=7 && am<=9 && lo>=18) return 'Very Loyal';
  if(det<=17 && am<=6 && lo>=18) return 'Loyal';
  if(det<=17 && am<=6 && lo>=10) return 'Unambitious';
  if(det<=14 && am>=7 && am<=14 && lo>=15 && pf<=14) return 'Fairly Loyal';
  if(det<=9 && sp>=18) return 'Sporting';
  if(det<=14 && am<=14 && lo<=14 && pf<=14 && sp>=15) return 'Fairly Sporting';
  if(sp<=6 && det>=10) return 'Unsporting';
  if(det<=9 && pf<=6) return 'Slack';
  if(pf<=9 && te<=6) return 'Temperamental';
  if(det<=9 && pr<=6) return 'Spineless';
  if(det<=6 && am<=9) return 'Low Determination';
  return 'Balanced';
}
function persOf(s){ const o = {}; PERS_KEYS.forEach((k,i)=>{ o[k] = s.pers ? s.pers.charCodeAt(i)-96 : 10; }); return o; }

/* ================= PERFORMANCE =================
   This season's numbers (club matches, all competitions) per 90 minutes, adjusted for the level each player played
   at, then ranked against every player whose natural position is the same as the slot's, with 900+ minutes. Each
   position weighs the stats that matter there. The ranking is against players who faced opposition near your club's
   level, so 50 is a typical regular at your level. All the stats used were checked against the game's own stats screens.

   Level: the average strength of the opponents a player's team faced this season, where strength is the average CA
   of a team's 16 best players. Teams without fixtures in the save (leagues the game runs in the background) use their
   own strength instead, since teams in a league are usually close to its level.

   Adjusting: the save shows how much each stat moves with the gap between a team's strength and its opponents'. For
   every team with enough minutes, its players' combined per-90 numbers are set against that gap, and the slope gives the
   effect of one CA point of opposition (goals, for example, change by about 18% for every 10 points). Each player's
   numbers are then moved from the level they faced to your club's. Counting stats move by a percentage; pass completion
   and average rating move by a fixed amount.

   Small samples: from 450 minutes a player is scored, with his numbers pulled towards the typical value for the
   position in proportion to how few minutes he has (450 minutes' worth of the typical value is mixed in). */
const PERF_MIN = 900, PERF_SHOW = 450, PERF_K = 450, PERF_BAND = 25;
const per90 = (p, v) => p.mins ? v*90/p.mins : null;
const PERF_METRICS = {
  xg:{name:'xG per 90', f:p=>per90(p, p.xg), t:p=>p.xg},
  goals:{name:'Goals per 90', f:p=>per90(p, p.goals), t:p=>p.goals},
  sot:{name:'Shots on target per 90', f:p=>per90(p, p.sot), t:p=>p.sot},
  xa:{name:'xA per 90', f:p=>per90(p, p.xa), t:p=>p.xa},
  drb:{name:'Dribbles per 90', f:p=>per90(p, p.drb), t:p=>p.drb},
  passes:{name:'Passes completed per 90', f:p=>per90(p, p.passC), t:p=>p.passC},
  passp:{name:'Pass completion', f:p=>p.passA>=50 ? p.passC/p.passA : null, pct:true, lin:true, t:p=>p.passC, d:p=>p.passA},
  tkl:{name:'Tackles won per 90', f:p=>per90(p, p.tklW), t:p=>p.tklW},
  kp:{name:'Key passes per 90', f:p=>p.x2 ? per90(p, p.kp) : null, t:p=>p.kp, x2:1},
  prog:{name:'Progressive passes per 90', f:p=>p.x2 ? per90(p, p.prog) : null, t:p=>p.prog, x2:1},
  int:{name:'Interceptions per 90', f:p=>p.x2 ? per90(p, p.int) : null, t:p=>p.int, x2:1},
  blk:{name:'Blocks per 90', f:p=>p.x2 ? per90(p, p.blk) : null, t:p=>p.blk, x2:1},
  clr:{name:'Clearances per 90', f:p=>p.x2 ? per90(p, p.clr) : null, t:p=>p.clr, x2:1},
  hdr:{name:'Headers won per 90', f:p=>p.x2 ? per90(p, p.hdrW) : null, t:p=>p.hdrW, x2:1},
  rating:{name:'Average rating', f:p=>p.avg, lin:true, t:p=>p.avg===null ? 0 : p.avg*p.mins, d:p=>p.avg===null ? 0 : p.mins},
};
/* the game's own match rating already weighs everything a player does, so it counts double everywhere */
const PERF_PROFILE = {
  GK:{rating:3, passp:1},
  DC:{int:2, tkl:1, hdr:1, clr:1, blk:1, passp:1, rating:2},
  FB:{tkl:1, int:1, prog:1, kp:1, xa:1, drb:1, rating:2},
  WB:{tkl:1, int:1, xa:2, kp:1, drb:1, prog:1, rating:2},
  DM:{int:2, tkl:2, prog:1, passes:1, passp:1, rating:2},
  MC:{prog:2, passes:1, passp:1, kp:1, tkl:1, int:1, rating:2},
  WM:{xa:2, kp:1, drb:2, xg:1, rating:2},
  AMW:{xa:2, kp:1, drb:2, xg:1, sot:1, rating:2},
  AMC:{xa:2, kp:2, xg:1, drb:1, prog:1, rating:2},
  ST:{xg:2, goals:1, sot:1, xa:1, rating:2},
};
const NAT_GROUP = {goa:'GK', dce:'DC', dls:'FB', drs:'FB', wbl:'WB', wbr:'WB', dmc:'DM', mce:'MC', mls:'WM', mrs:'WM', aml:'AMW', amr:'AMW', amc:'AMC', ace:'ST'};
function naturalGroup(s){ let best = -1, g = null; POS_KEYS.forEach((k,i)=>{ const v = s.pos.charCodeAt(i)-96; if(v>best){ best = v; g = NAT_GROUP[k]; } }); return g; }

/* the team a player's minutes came with: the club he's on loan at, his youth or reserve side, or his club */
function perfTeam(pid, p, s){
  if(s && s.onLoan && HB.loan.has(pid)) return HB.loan.get(pid);
  if(s && s.youth && HB.youthTeam.has(pid)) return HB.youthTeam.get(pid);
  return p.club;
}
/* {level, from}: from 'faced' (opponents in this season's fixtures) or 'own' (the team's own strength) */
/* matches each team has played this season, as the most appearances any of its players has */
function teamGames(){
  if(HB._tg) return HB._tg;
  const tg = new Map(); HB.pl.forEach(p=>{ const t = perfTeam(p.pid, p, HB.sc.get(p.pid)), n = p.apps + p.subs; if(n > (tg.get(t)||0)) tg.set(t, n); });
  return HB._tg = tg;
}
/* fixtures stand for the level only when they cover most of the team's matches: clubs whose league the game runs in the
   background have only their cup or European ties in the save, which says little about their week-to-week opposition */
function teamLevel(team){
  const v = HB.ts.get(team); if(!v) return null;
  if(v[1]>0 && v[2]>=5 && v[2] >= .6*(teamGames().get(team)||0)) return {level:v[1], from:'faced', n:v[2]};
  if(v[0]>0) return {level:v[0], from:'own'};
  return null;
}
const playerLevel = (pid, p, s) => teamLevel(perfTeam(pid, p, s));
const perfRef = () => { const l = teamLevel(HB.club); return l ? l.level : 140; };

/* How much each stat moves per CA point of gap between a team and its opponents, from every team with 9,000+ player
   minutes and 8+ matches against known opposition: counting stats as a log-scale slope, the rest as a plain one. */
function perfSlopes(sex){
  const T = new Map();
  HB.pl.forEach(p=>{ if(sexOf(p.pid)!==sex || !p.mins) return; const team = perfTeam(p.pid, p, HB.sc.get(p.pid));
    let o = T.get(team); if(!o){ o = {mins:0, x2:0, n:{}, d:{}}; T.set(team, o); }
    o.mins += p.mins; if(p.x2) o.x2 += p.mins;
    Object.entries(PERF_METRICS).forEach(([m, d])=>{ if(d.x2 && !p.x2) return; o.n[m] = (o.n[m]||0) + d.t(p); o.d[m] = (o.d[m]||0) + (d.d ? d.d(p) : p.mins); }); });
  const out = {};
  Object.entries(PERF_METRICS).forEach(([m, d])=>{
    const pts = [];
    T.forEach((o, team)=>{ const v = HB.ts.get(team), lv = teamLevel(team); if(!v || v[0]<=0 || !lv || lv.from!=='faced' || v[2]<8 || o.mins<9000 || !o.d[m] || o.n[m]<=0) return;
      const val = d.d ? o.n[m]/o.d[m] : o.n[m]*90/o.d[m]; pts.push([v[0]-v[1], d.lin ? val : Math.log(val)]); });
    if(pts.length<40){ out[m] = null; return; }
    let mx = 0, my = 0; pts.forEach(([x,y])=>{ mx += x; my += y; }); mx /= pts.length; my /= pts.length;
    let sxx = 0, sxy = 0; pts.forEach(([x,y])=>{ sxx += (x-mx)*(x-mx); sxy += (x-mx)*(y-my); });
    out[m] = sxx ? sxy/sxx : null;
  });
  out.teams = T.size; return out;
}
/* Per sex: for each position and stat, the transform, the level effect and the sorted adjusted values of ranked players */
function perfModel(sex){
  HB._perf = HB._perf || {};
  if(HB._perf[sex]) return HB._perf[sex];
  const ref = perfRef(), groups = {};
  let slopes = perfSlopes(sex); if(Object.values(slopes).filter(v=>v!==null).length<10 && sex!=='m') slopes = perfSlopes('m');   // too few women's teams: use the men's
  Object.keys(PERF_PROFILE).forEach(g=>{ groups[g] = {rows:[]}; });
  HB.sc.forEach((s, pid)=>{
    if(sexOf(pid)!==sex) return;
    const p = HB.pl.get(pid); if(!p || p.mins<PERF_MIN) return;
    const g = naturalGroup(s); if(!groups[g]) return;
    const lv = playerLevel(pid, p, s); if(!lv) return;
    groups[g].rows.push({p, ca:s.ca, level:lv.level});
  });
  const model = {ref, slopes};
  Object.entries(groups).forEach(([g, G])=>{
    model[g] = {};
    Object.entries(PERF_METRICS).forEach(([m, d])=>{
      const vals = G.rows.map(r=>({r, v:d.f(r.p)})).filter(x=>x.v!==null && isFinite(x.v));
      if(vals.length<30){ model[g][m] = null; return; }
      const k = slopes[m] || 0;
      /* facing opposition at your level instead of theirs changes the gap by (their level - your level) */
      const adj = (v, level) => d.lin ? v + k*(level-ref) : v*Math.exp(k*(level-ref));
      /* rank against players who faced opposition near your level (within PERF_BAND CA below it, or above), so 50 is a
         typical regular at your level; widen the band where that leaves too few */
      let near = vals.filter(x=>x.r.level>=ref-PERF_BAND);
      if(near.length<150) near = vals.filter(x=>x.r.level>=ref-2*PERF_BAND);
      if(near.length<150) near = vals;
      const pool = near.map(x=>adj(x.v, x.r.level)).sort((a,b)=>a-b);
      model[g][m] = {adj, pool, mid:pool[Math.floor(pool.length/2)], k};
    });
  });
  HB._perf[sex] = model; return model;
}
function pctIn(arr, v){ let lo = 0, hi = arr.length; while(lo<hi){ const m = (lo+hi)>>1; if(arr[m]<v) lo = m+1; else hi = m; } return arr.length ? lo/arr.length*100 : null; }
const slotGroup = i => GRID[S.players[i].ip_at][2];
/* the role in your tactic shifts the weights: what the role asks for counts once more */
const ROLE_TILT_NOTE = 'Creators: key passes and progressive passes. Runners: dribbles and xG (progressive passes and dribbles for centre-backs). Holding roles: pass completion (headers won for a Target Forward). Pressing roles out of possession: tackles won. Covering roles: interceptions.';
function slotProfile(i){
  const g = slotGroup(i), w = Object.assign({}, PERF_PROFILE[g] || PERF_PROFILE.MC), pl = S.players[i];
  const add = (m, v) => { w[m] = (w[m]||0) + v; };
  const ic = IP[pl.ip] ? IP[pl.ip].cat : '', oc = OOP[pl.oop] ? OOP[pl.oop].cat : '';
  if(g==='GK'){ if(ic==='create') add('passp', 1); return w; }
  if(ic==='create'){ add('kp', 1); add('prog', 1); }
  else if(ic==='run'){ if(g==='DC'){ add('prog', 1); add('drb', 1); } else { add('drb', 1); add('xg', 1); } }
  else if(ic==='hold'){ if(g==='ST') add('hdr', 2); else add('passp', 1); }
  if(oc==='press') add('tkl', 1); else if(oc==='cover') add('int', 1);
  return w;
}
function perfScore(p, i, detail){
  const none = why => detail ? {score:null, rows:[], why} : null;
  if(!p || p.mins<PERF_SHOW) return none('mins');
  const s = HB.sc.get(p.pid), lv = playerLevel(p.pid, p, s);
  if(!lv) return none('level');
  const g = slotGroup(i), prof = slotProfile(i), all = perfModel(sexOf(p.pid)), M = all[g] || all.MC;
  const shrink = p.mins<PERF_MIN;
  let sum = 0, w = 0; const rows = [];
  Object.entries(prof).forEach(([m, wt])=>{ const mm = M[m]; if(!mm) return;
    const v = PERF_METRICS[m].f(p); if(v===null || !isFinite(v)) return;
    let a = mm.adj(v, lv.level);
    if(shrink) a = (a*p.mins + mm.mid*PERF_K)/(p.mins + PERF_K);
    const pc = pctIn(mm.pool, a); if(pc===null) return;
    sum += pc*wt; w += wt; rows.push({m, v, a, pc, wt}); });
  const score = w ? sum/w : null;
  return detail ? {score, rows, g, sex:sexOf(p.pid), lv, ref:all.ref, small:shrink} : score;
}
const perfBand = v => v===null ? '' : v>=75 ? 'hi' : v<35 ? 'lo' : '';
const fmtPerf = v => v===null || v===undefined ? '–' : Math.round(v);
const PERF_GROUP_NAME = {GK:'goalkeepers', DC:'centre-backs', FB:'full-backs', WB:'wing-backs', DM:'defensive midfielders', MC:'central midfielders', WM:'wide midfielders', AMW:'wingers', AMC:'attacking midfielders', ST:'strikers'};
function perfTable(p, i){
  const d = perfScore(p, i, true);
  if(d.score===null) return `<p class="small">${d.why==='level' ? (HB.ts.size ? 'No level to judge these numbers by: the save has neither fixtures nor a full squad for the team these minutes came with.' : 'Load your save again to score performance. It now needs the strength of each team, which older loads didn\'t keep.') : `Under ${PERF_SHOW} minutes this season, so too little to rank.`}</p>`;
  const fmtV = (m, v) => PERF_METRICS[m].pct ? (v*100).toFixed(1)+'%' : v.toFixed(2);
  const u = hideHidden() ? '' : ' CA';      // team strength is built from CA, so the unit goes when hidden information is off
  const lvl = d.lv.from==='faced' ? `Their team's opponents this season averaged ${Math.round(d.lv.level)}${u} in strength across ${d.lv.n} matches` : `The game runs their team's league in the background, so the save has too few of its fixtures; the team's own strength (${Math.round(d.lv.level)}${u}) stands in for the level`;
  return tableHTML([{h:'Stat', txt:true, f:r=>esc(PERF_METRICS[r.m].name)}, {h:'This season', f:r=>fmtV(r.m, r.v)}, {h:'At your level', f:r=>fmtV(r.m, r.a)}, {h:'Percentile', f:r=>`<b class="${perfBand(r.pc)}">${Math.round(r.pc)}</b>`}, {h:'Weight', f:r=>'×'+r.wt}], d.rows)
    + `<p class="small">${lvl}; your club's averaged ${Math.round(d.ref)}. "At your level" is each number moved to what players of the same ability produce against opposition like yours. Ranked against ${d.sex==='w' ? 'women\'s ' : ''}${PERF_GROUP_NAME[d.g] || 'players'} with ${PERF_MIN}+ minutes whose opposition was at or near your level, adjusted the same way, so 50 is a typical regular at your level. The weights follow the position and the roles this slot has in your tactic (${esc(slotRoles(i))}). Score <b class="${perfBand(d.score)}">${Math.round(d.score)}</b> of 100${d.small ? `, from only ${p.mins.toLocaleString('en-GB')} minutes, so the numbers are pulled towards the typical value for the position` : ''}.</p>`;
}

/* ================= SQUAD FROM THE SAVE, AND SCOUTING =================
   Every player's attributes, position ratings, date of birth and the game's current and potential ability (CA, PA,
   1-200) come from the save's database. Effectiveness uses the same role-fit formula as the board. */

/* Your squad, built from the save: first team (with players on loan to you), then youth and reserve players.
   Your players out on loan elsewhere are left out. */
const atMyClub = (X, pid) => { const p = X.pl.get(pid), s = X.sc.get(pid); if(!p) return false;
  return X.loan.get(pid)===X.club || (p.club===X.club && !(s && s.onLoan)); };
function squadFromHub(X){
  const mine = [...X.sc.entries()].filter(([pid])=>atMyClub(X, pid));
  if(!mine.length) return null;
  const row = ([pid, s]) => { const p = X.pl.get(pid), parts = p.name.split(' ');
    return [`save:${pid}`, p.name.slice(0,40), (parts.length>1 ? parts.slice(-1)[0] : p.name).slice(0,20), s.pos, s.att]; };
  const byCa = (a,b) => b[1].ca - a[1].ca;
  const first = mine.filter(([,s])=>!s.youth).sort(byCa), youth = mine.filter(([,s])=>s.youth).sort(byCa);
  const teams = [{name:'First team', p:first.map(row)}];
  if(youth.length) teams.push({name:'Youth and reserves', p:youth.map(row)});
  return {club:clubLong(X.club), src:'save', teams};
}
const fmtMoney = v => !v ? '–' : v>=1e6 ? `£${(v/1e6).toFixed(v>=1e8 ? 0 : 1)}M` : v>=1e3 ? `£${Math.round(v/1e3)}K` : `£${v}`;
/* the save holds £300M for about 3,000 players, most of them modest: a placeholder, not a value */
const valueOk = s => s.value>0 && s.value<3e8;
const fmtValue = s => valueOk(s) ? fmtMoney(s.value) : 'Not set';
const attOf = (s, k) => s.att.charCodeAt(ATT_KEYS.indexOf(k))-96;
function persLabel(s){ if(s._pl===undefined) s._pl = s.pers ? personality(persOf(s), attOf(s,'de'), attOf(s,'ld'), ageOf(s)) : ''; return s._pl; }
const persClass = l => GOOD_PERS.includes(l) ? 'hi' : BAD_PERS.includes(l) ? 'lo' : '';
const savePid = id => typeof id==='string' && id.startsWith('save:') ? +id.slice(5) : null;

/* Fast effectiveness for compact players (attribute and position letters), same formula as effOf */
const scorerCache = new Map();
function scorerFor(role, code){
  const k = role + '@' + code; if(scorerCache.has(k)) return scorerCache.get(k);
  const [key, sec] = FIT_SPLIT[role], ft = footNeed(role, code), idx = [], w = [];
  key.forEach(a=>{ idx.push(ATT_KEYS.indexOf(a)); w.push(3); });
  sec.forEach(a=>{ idx.push(ATT_KEYS.indexOf(a)); w.push(1); });
  if(ft){ idx.push(ATT_KEYS.indexOf(ft)); w.push(2); }
  const W = w.reduce((a,b)=>a+b, 0), pi = POS_KEYS.indexOf(famKey(code));
  const fn = (att, pos) => { let s = 0; for(let j=0;j<idx.length;j++) s += (att.charCodeAt(idx[j])-96)*w[j];
    const role = s/W, pf = posFitStr(att, code), fit = blendFit(role, pf), fam = pos.charCodeAt(pi)-96; return {fit, role, pos:pf, fam, eff:fit*famFactor(fam)}; };
  scorerCache.set(k, fn); return fn;
}
function slotScore(s, i){
  const p = S.players[i];
  const a = scorerFor(p.ip, p.ip_at)(s.att, s.pos), b = scorerFor(p.oop, p.oop_at)(s.att, s.pos);
  return {ip:a, oop:b, both:(a.eff+b.eff)/2};
}
function bestSlot(s){
  let best = null; S.players.forEach((_,i)=>{ const r = slotScore(s, i); if(!best || r.both>best.both) best = Object.assign(r, {i}); });
  return best;
}
const slotLabel = i => { const p = S.players[i]; return `${lab(p.ip_at)}${p.oop_at!==p.ip_at ? '→'+lab(p.oop_at) : ''}`; };
const slotRoles = i => { const p = S.players[i]; return `${IP[p.ip].name} / ${OOP[p.oop].name}`; };
function ageOf(s){
  if(!s.dy || !HB.today) return null;
  const born = new Date(s.dy, 0, s.dd), t = HB.today;
  let a = t.getFullYear() - born.getFullYear();
  if(t.getMonth()<born.getMonth() || (t.getMonth()===born.getMonth() && t.getDate()<born.getDate())) a--;
  return a;
}
const POS_SHOW = [['goa','GK'],['dls','DL'],['dce','DC'],['drs','DR'],['wbl','WBL'],['dmc','DM'],['wbr','WBR'],['mls','ML'],['mce','MC'],['mrs','MR'],['aml','AML'],['amc','AMC'],['amr','AMR'],['ace','ST']];
function naturalPos(s){
  const r = POS_SHOW.map(([k,l])=>[l, s.pos.charCodeAt(POS_KEYS.indexOf(k))-96]).filter(x=>x[1]>=15).sort((a,b)=>b[1]-a[1]);
  return r.map(x=>x[0]).slice(0,3).join(', ') || '–';
}

/* ---- Team tab: how the squad fits the tactic on the board ---- */
function squadCards(){
  const club = HB.club;
  const squad = [...HB.sc.entries()].filter(([pid])=>{ const p = HB.pl.get(pid); return p && p.club===club; }).map(([pid,s])=>({pid, s, p:HB.pl.get(pid)}));
  if(!squad.length) return '';
  const onBoard = new Map(); S.players.forEach((q,i)=>{ const id = savePid(q.pid); if(id) onBoard.set(id, i); });
  const depth = S.players.map((q,i)=>{
    const ranked = squad.map(x=>({x, r:slotScore(x.s, i)})).sort((a,b)=>b.r.both-a.r.both).slice(0,3);
    return {i, ranked};
  });
  const tac = S.save && S.save.tactics[S.save.pick] ? S.save.tactics[S.save.pick].name : 'the tactic on the board';
  const depthRows = depth.map(d=>`<tr><th scope="row" class="txt"><b>${slotLabel(d.i)}</b><small>${esc(slotRoles(d.i))}</small></th>${d.ranked.map(({x,r})=>`<td class="txt dc${onBoard.get(x.pid)===d.i ? ' cur' : ''}">${pLink(x.pid, x.p.name)} <b class="${effBand(r.both)}">${f1(r.both)}</b></td>`).join('')}</tr>`).join('');
  const fitRows = squad.map(x=>({x, b:bestSlot(x.s), age:ageOf(x.s)})).sort((a,b)=>b.b.both-a.b.both);
  const FIT_COLS = [
    {h:'Player', txt:true, f:r=>`${pLink(r.x.pid, r.x.p.name)}${onBoard.has(r.x.pid) ? ` <span class="xi">${lab(S.players[onBoard.get(r.x.pid)].ip_at)}</span>` : ''}${r.x.s.youth ? ' <small class="muted">other squad</small>' : r.x.s.onLoan && HB.loan.has(r.x.pid) ? ` <small class="muted">on loan at ${esc(clubShort(HB.loan.get(r.x.pid)))}</small>` : ''}`},
    {h:'Age', f:r=>r.age ?? '–'}, {h:'Positions', txt:true, f:r=>esc(naturalPos(r.x.s))},
    {h:'Best slot', txt:true, f:r=>`${slotLabel(r.b.i)}`}, {h:'In poss', f:r=>`<b class="${effBand(r.b.ip.eff)}">${f1(r.b.ip.eff)}</b>`},
    {h:'Out of poss', f:r=>`<b class="${effBand(r.b.oop.eff)}">${f1(r.b.oop.eff)}</b>`}, {h:'Effectiveness', f:r=>`<b class="${effBand(r.b.both)}">${f1(r.b.both)}</b>`},
    {h:'Personality', txt:true, f:r=>`<span class="${persClass(persLabel(r.x.s))}">${esc(persLabel(r.x.s) || '–')}</span>`},
    {h:'Performance', f:r=>{ const v = perfScore(r.x.p, r.b.i); return `<b class="${perfBand(v)}">${fmtPerf(v)}</b>`; }},
    {h:'Value', f:r=>fmtValue(r.x.s)}, ...(hideHidden() ? [] : [{h:'CA', f:r=>r.x.s.ca}, {h:'PA', f:r=>r.x.s.pa}]),
  ];
  const xi = S.players.map((q,i)=>{ const id = savePid(q.pid); const s = id && HB.sc.get(id); return s ? slotScore(s, i).both : null; }).filter(v=>v!==null);
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Depth chart</span><span class="sub">Best three in each position of ${esc(tac)}, by effectiveness</span></div>
      <div class="tblwrap"><table class="st depth"><thead><tr><th scope="col" class="txt"><span class="th">Position</span></th><th scope="col" class="txt"><span class="th">1st choice</span></th><th scope="col" class="txt"><span class="th">2nd</span></th><th scope="col" class="txt"><span class="th">3rd</span></th></tr></thead><tbody>${depthRows}</tbody></table></div>
      <p class="small">${xi.length ? `The XI on the board averages <b>${f1(xi.reduce((a,v)=>a+v,0)/xi.length)}</b>. ` : ''}Effectiveness averages the in- and out-of-possession roles: role fit and position fit (the game's own weighting for the position) counted equally, scaled down by the position rating. An outlined name is the player picked there now. Change the tactic on the Tactics tab and this follows it.</p></section>
    <section class="card span12"><div class="sec-h"><span class="lbl">Squad fit</span><span class="sub">Every player at their best position in the tactic</span></div>
      ${tableHTML(FIT_COLS, fitRows, {id:'fit', rowClass:r=>onBoard.has(r.x.pid) ? 'on' : ''})}
      ${hideHidden() ? '' : '<p class="small">CA and PA are the game\'s hidden current and potential ability (1–200), read from the save.</p>'}</section>`;
}

/* ================= DISPLAY SETTINGS =================
   Per-viewer choices kept in this browser: light or dark, accent colour (ink, your club's colours or one picked
   here), density, effectiveness numbers on the pitch and which table columns show. The save doesn't hold club
   colours in a form this page can read, so they come from a list of clubs in the top 100 leagues; any club can
   have its own picked here instead, kept for that club. */
const PREF_KEY = 'half-space-prefs-v1';
const PREF_DEF = {cv:1, theme:'auto', accent:'club', custom:'#2d6b4a', density:'comfy', effNums:true, clubCols:{}, cols:{}, hide:{}};
function loadPrefs(){
  let d = null; try{ d = JSON.parse(localStorage.getItem(PREF_KEY)); }catch(e){}
  const p = Object.assign({}, PREF_DEF, d && typeof d==='object' ? d : {});
  const hex = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
  if(!['auto','light','dark'].includes(p.theme)) p.theme = 'auto';
  if(!['ink','club','custom'].includes(p.accent)) p.accent = 'club';
  /* club colours became the default once the list of clubs' colours arrived; ink was the old default */
  if(d && typeof d==='object' && d.cv!==1){ if(p.accent==='ink') p.accent = 'club'; p.cv = 1; }
  if(!hex(p.custom)) p.custom = PREF_DEF.custom;
  if(!['comfy','compact'].includes(p.density)) p.density = 'comfy';
  p.effNums = p.effNums!==false;
  const cc = {}; if(p.clubCols && typeof p.clubCols==='object') Object.entries(p.clubCols).slice(0,200).forEach(([k,v])=>{ if(Array.isArray(v) && v.length===2 && v.every(hex)) cc[String(k).slice(0,80)] = v; });
  p.clubCols = cc;
  const cols = {}; if(p.cols && typeof p.cols==='object') Object.entries(p.cols).forEach(([id,m])=>{ if(m && typeof m==='object'){ cols[id] = {}; Object.entries(m).forEach(([k,v])=>{ cols[id][k] = !!v; }); } });
  p.cols = cols;
  const hide = {}; if(p.hide && typeof p.hide==='object') Object.entries(p.hide).slice(0,200).forEach(([k,v])=>{ if(v===true) hide[String(k).slice(0,80)] = true; });
  p.hide = hide;
  return p;
}
const PREFS = loadPrefs();
function savePrefs(){ try{ localStorage.setItem(PREF_KEY, JSON.stringify(PREFS)); }catch(e){} }

/* colour maths for keeping an accent readable */
const hexRgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const rgbHex = c => '#'+c.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join('');
const lum = c => { const f = v => { v /= 255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }; const [r,g,b] = c.map(f); return .2126*r+.7152*g+.0722*b; };
const contrast = (a,b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const mixRgb = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const clubName = () => (S.squad && S.squad.club) || '';
/* hidden information (CA, PA, growth, personality values) switched off for this save's club */
const hideHidden = () => !!PREFS.hide[clubName()];
function isDark(){ return PREFS.theme==='dark' || (PREFS.theme==='auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
/* the club's colours: picked here if you've picked them, else from the list */
const clubCols = () => PREFS.clubCols[clubName()] || clubColours(clubName());
function accentHex(){
  if(PREFS.accent==='custom') return PREFS.custom;
  if(PREFS.accent==='club'){
    const c = clubCols(); if(!c) return null;
    /* a white shirt on a light page (or a black one on a dark page) can't mark anything, so the second colour leads */
    const panel = isDark() ? [20,27,23] : [243,244,240];
    return contrast(hexRgb(c[0]), panel) < 1.6 && contrast(hexRgb(c[1]), panel) >= 1.6 ? c[1] : c[0];
  }
  return null;
}
function applyPrefs(){
  const r = document.documentElement;
  if(PREFS.theme==='auto') delete r.dataset.theme; else r.dataset.theme = PREFS.theme;
  r.dataset.density = PREFS.density;
  r.dataset.effnums = PREFS.effNums ? 'on' : 'off';
  const hex = accentHex(), dark = isDark();
  if(hex){
    /* the selected state must stand out from the panels (3:1), so lift or deepen the colour until it does */
    const panel = dark ? [20,27,23] : [243,244,240], toward = dark ? [255,255,255] : [0,0,0];
    let c = hexRgb(hex);
    for(let k=0; k<10 && contrast(c, panel)<3; k++) c = mixRgb(c, toward, .15);
    const fg = contrast(c, [255,255,255]) >= contrast(c, [16,20,18]) ? '#FFFFFF' : '#101412';
    r.style.setProperty('--active-bg', rgbHex(c)); r.style.setProperty('--active-fg', fg);
  } else { r.style.removeProperty('--active-bg'); r.style.removeProperty('--active-fg'); }
  const cc = PREFS.accent==='club' && clubCols();
  if(cc){ r.style.setProperty('--club-1', cc[0]); r.style.setProperty('--club-2', cc[1]); r.classList.add('clubbed'); }
  else { r.style.removeProperty('--club-1'); r.style.removeProperty('--club-2'); r.classList.remove('clubbed'); }
}
if(window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ()=>{ if(PREFS.theme==='auto') applyPrefs(); });

/* table columns: the first column always shows; others follow the viewer's choice, else their default */
const COLREG = {};
const colKey = c => c.k || c.h;
function colOn(id, c){ const m = PREFS.cols[id]; return m && colKey(c) in m ? m[colKey(c)] : !c.off; }
function visCols(id, cols){ COLREG[id] = cols; return cols.filter((c,i)=>i===0 || colOn(id, c)); }

function prefsHTML(){
  const seg = (name, cur, opts) => `<div class="seg" role="radiogroup" aria-label="${name}">${opts.map(([v,l])=>`<button role="radio" data-pref="${name}" data-v="${v}" aria-checked="${cur===v}">${l}</button>`).join('')}</div>`;
  const club = clubName(), mine = PREFS.clubCols[club], cc = mine || clubColours(club);
  return `<div class="pf-row"><span class="lbl">Appearance</span>${seg('theme', PREFS.theme, [['auto','Match device'],['light','Light'],['dark','Dark']])}</div>
    <div class="pf-row"><span class="lbl">Accent</span>${seg('accent', PREFS.accent, [['ink','Ink'],['club','Club colours'],['custom','Custom']])}
      ${PREFS.accent==='club' ? (club ? `<div class="pf-cols"><label class="pf-c"><input type="color" id="pfC1" value="${cc ? cc[0] : '#16201A'}"><span>Main</span></label><label class="pf-c"><input type="color" id="pfC2" value="${cc ? cc[1] : '#FFFFFF'}"><span>Second</span></label><span class="small">${mine ? `Your picks for ${esc(club)}.` : cc ? `${esc(club)}'s colours. Change them here if they're off.` : `${esc(club)} isn't on the list. Pick its colours; they're kept for this club.`}</span>${mine && clubColours(club) ? '<button class="btn" id="pfCReset">Use the listed colours</button>' : ''}</div>` : '<p class="small">Load your save first, then pick your club\'s colours here.</p>') : ''}
      ${PREFS.accent==='custom' ? `<div class="pf-cols"><label class="pf-c"><input type="color" id="pfCu" value="${PREFS.custom}"><span>Colour</span></label></div>` : ''}</div>
    <div class="pf-row"><span class="lbl">Density</span>${seg('density', PREFS.density, [['comfy','Comfortable'],['compact','Compact']])}</div>
    <label class="check"><input type="checkbox" id="pfEff"${PREFS.effNums ? ' checked' : ''}> Effectiveness numbers on the pitch</label>
    <div class="pf-row"><label class="check"><input type="checkbox" id="pfHide"${hideHidden() ? ' checked' : ''}${club ? '' : ' disabled'}> Hide hidden information${club ? ` for ${esc(club)}` : ''}</label>
      <p class="small">${club ? 'Takes away CA, PA, growth and the personality numbers, and the scouting presets built on them, as in the game. Kept for this club.' : 'Load a save first; it\'s kept per club.'}</p></div>
    <button class="btn" id="pfCols"${Object.keys(PREFS.cols).length ? '' : ' disabled'}>Show default table columns</button>
    <p class="small">Right-click a player on the pitch or in the squad list to change roles or who plays there. Right-click a table's header row to choose its columns.</p>`;
}
function renderPrefs(){
  const box = $('#prefBox'); if(!box || box.hidden) return;
  box.innerHTML = prefsHTML();
  box.querySelectorAll('[data-pref]').forEach(b=>b.addEventListener('click', ()=>{ PREFS[b.dataset.pref] = b.dataset.v; savePrefs(); applyPrefs(); renderPrefs(); }));
  const club = clubName();
  const setClub = () => { PREFS.clubCols[club] = [$('#pfC1').value, $('#pfC2').value]; savePrefs(); applyPrefs(); };
  if($('#pfCReset')) $('#pfCReset').addEventListener('click', ()=>{ delete PREFS.clubCols[club]; savePrefs(); applyPrefs(); renderPrefs(); });
  if($('#pfC1')){ $('#pfC1').addEventListener('input', setClub); $('#pfC2').addEventListener('input', setClub); $('#pfC1').addEventListener('change', renderPrefs); $('#pfC2').addEventListener('change', renderPrefs); }
  if($('#pfCu')) $('#pfCu').addEventListener('input', e=>{ PREFS.custom = e.target.value; savePrefs(); applyPrefs(); });
  $('#pfEff').addEventListener('change', e=>{ PREFS.effNums = e.target.checked; savePrefs(); applyPrefs(); });
  $('#pfHide').addEventListener('change', e=>{ if(e.target.checked) PREFS.hide[club] = true; else delete PREFS.hide[club]; savePrefs(); renderTab(); });
  $('#pfCols').addEventListener('click', ()=>{ PREFS.cols = {}; savePrefs(); renderTab(); renderPrefs(); });
}
function togglePrefs(open){
  const box = $('#prefBox'), btn = $('#prefBtn');
  const show = open===undefined ? box.hidden : open;
  box.hidden = !show; btn.setAttribute('aria-expanded', String(show));
  if(show) renderPrefs();
}
function wirePrefs(){
  $('#prefBtn').addEventListener('click', ()=>togglePrefs());
  document.addEventListener('pointerdown', e=>{ const box = $('#prefBox'); if(!box.hidden && !e.target.closest('.prefwrap')) togglePrefs(false); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && !$('#prefBox').hidden){ togglePrefs(false); $('#prefBtn').focus(); } });
  applyPrefs();
}

/* ================= RIGHT-CLICK MENUS =================
   One small menu used everywhere: players on the pitch (roles, who plays there), the squad list (where a player
   plays) and table header rows (which columns show, and sorting). Keyboard: arrows move, Enter picks, Right opens a
   sub-menu, Left or Escape goes back. Items: {h} heading, {sep}, {label, check, radio, run, keep, sub:[...]} */
let CM = [];
function closeMenus(depth=0){ while(CM.length>depth){ CM.pop().remove(); } }
function menuEl(items, x, y, depth, anchor){
  const m = document.createElement('div'); m.className = 'cmenu'; m.setAttribute('role','menu');
  items.forEach(it=>{
    if(it.sep){ m.appendChild(document.createElement('hr')); return; }
    if(it.h){ const h = document.createElement('div'); h.className = 'mh'; h.textContent = it.h; m.appendChild(h); return; }
    const b = document.createElement('button');
    b.setAttribute('role', it.check!==undefined ? (it.radio ? 'menuitemradio' : 'menuitemcheckbox') : 'menuitem');
    if(it.check!==undefined) b.setAttribute('aria-checked', String(!!it.check));
    if(it.disabled) b.disabled = true;
    const ck = document.createElement('span'); ck.className = 'ck'; ck.textContent = it.check ? (it.radio ? '●' : '✓') : '';
    const lb = document.createElement('span'); lb.className = 'ml'; lb.textContent = it.label;
    b.append(ck, lb);
    if(it.note){ const n = document.createElement('span'); n.className = 'mn'; n.textContent = it.note; b.appendChild(n); }
    if(it.sub){ b.setAttribute('aria-haspopup','menu'); b.setAttribute('aria-expanded','false'); const a = document.createElement('span'); a.className = 'mar'; a.textContent = '›'; b.appendChild(a); }
    const openSub = () => {
      closeMenus(depth+1);
      m.querySelectorAll('[aria-expanded="true"]').forEach(x=>x.setAttribute('aria-expanded','false'));
      b.setAttribute('aria-expanded','true');
      /* on a narrow screen a sub-menu takes the menu's place, with a way back, instead of covering it */
      if(innerWidth < 640){
        const pr = m.getBoundingClientRect();
        m.style.visibility = 'hidden';
        menuEl([{label:'‹ Back', back:1, run(){ closeMenus(depth+1); m.style.visibility = ''; b.setAttribute('aria-expanded','false'); b.focus(); }}, ...it.sub], pr.left, pr.top, depth+1);
        return;
      }
      const r = b.getBoundingClientRect();
      menuEl(it.sub, r.right-4, r.top-5, depth+1, r);
    };
    b.addEventListener('click', e=>{
      e.stopPropagation();
      if(it.sub){ openSub(); const c = CM[depth+1]; const f = c && c.querySelector('button:not(:disabled)'); if(f) f.focus(); return; }
      if(it.check!==undefined && it.keep){ it.check = it.radio ? true : !it.check; b.setAttribute('aria-checked', String(it.check)); ck.textContent = it.check ? (it.radio ? '●' : '✓') : ''; }
      if(it.back){ it.run(); return; }
      if(!it.keep) closeMenus(); else CM.t = performance.now();
      it.run && it.run();
    });
    b.addEventListener('pointerenter', e=>{ if(e.pointerType!=='mouse' || innerWidth < 640) return; if(it.sub) openSub(); else closeMenus(depth+1); b.focus({preventScroll:true}); });
    b._open = it.sub ? openSub : null;
    m.appendChild(b);
  });
  m.addEventListener('keydown', e=>{
    const bs = [...m.querySelectorAll('button:not(:disabled)')], k = bs.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const n = bs.length; bs[((k<0 ? (e.key==='ArrowDown' ? -1 : 0) : k) + (e.key==='ArrowDown' ? 1 : -1) + n) % n].focus(); }
    else if(e.key==='ArrowRight' && k>=0 && bs[k]._open){ e.preventDefault(); bs[k].click(); }
    else if(e.key==='ArrowLeft' && depth>0){ e.preventDefault(); closeMenus(depth); CM[depth-1].style.visibility = ''; const p = CM[depth-1].querySelector('[aria-expanded="true"]'); if(p){ p.setAttribute('aria-expanded','false'); p.focus(); } }
    else if(e.key==='Escape'){ e.preventDefault(); closeMenus(); if(CM.ret) CM.ret.focus(); }
    else if(e.key==='Tab'){ e.preventDefault(); }
  });
  document.body.appendChild(m);
  /* keep it on screen: flip a sub-menu to the left of its parent, and slide anything else back inside */
  const W = innerWidth, H = innerHeight, w = m.offsetWidth, h = m.offsetHeight;
  let left = x, top = y;
  if(left+w > W-8) left = anchor ? Math.max(8, anchor.left-w+4) : Math.max(8, W-w-8);
  if(top+h > H-8) top = Math.max(8, H-h-8);
  m.style.left = left+'px'; m.style.top = top+'px';
  CM.push(m);
  return m;
}
function openMenu(e, items, ret){
  e.preventDefault(); closeMenus(); hideTip && hideTip();
  let x = e.clientX, y = e.clientY;
  if(!x && !y && e.target.getBoundingClientRect){ const r = e.target.getBoundingClientRect(); x = r.left+8; y = r.bottom; }   // from the keyboard
  menuEl(items, x, y, 0);
  CM.ret = ret || null; CM.t = performance.now();
  const f = CM[0].querySelector('button:not(:disabled)'); if(f) f.focus({preventScroll:true});
}
document.addEventListener('pointerdown', e=>{ if(CM.length && !e.target.closest('.cmenu')) closeMenus(); }, true);
window.addEventListener('resize', ()=>closeMenus());
/* scrolling the page closes a menu, but not the scroll a menu's own change can cause when it redraws a table */
document.addEventListener('scroll', e=>{ if(CM.length && !(e.target.closest && e.target.closest('.cmenu')) && performance.now()-(CM.t||0) > 400) closeMenus(); }, true);

const boardName = i => { const sq = sqOf(i), p = S.players[i]; return sq ? sq.name : (p.name || ''); };
function pitchMenu(i){
  const p = S.players[i];
  const gIP = groupOf(ipCodes(), p.ip_at), gOOP = groupOf(oopCodes(), p.oop_at);
  const nm = boardName(i);
  const items = [{h: `${lab(p.ip_at)}${p.oop_at!==p.ip_at ? ' → '+lab(p.oop_at) : ''}${nm ? ' · '+nm : ''}`},
    {label:'In possession role', note:IP[p.ip].name, sub: IP_POOL[gIP].map(k=>({label:IP[k].name, radio:true, check:p.ip===k, run(){ p.ip = k; changed(); }}))},
    {label:'Out of possession role', note:OOP[p.oop].name, sub: OOP_POOL[gOOP].map(k=>({label:OOP[k].name, radio:true, check:p.oop===k, run(){ p.oop = k; changed(); }}))}];
  if(S.squad && pool().length){
    const ranked = pool().map(q=>({q, v:slotEff(q,i).both})).sort((a,b)=>b.v-a.v).slice(0,12);
    items.push({label:'Who plays here', note:nm || 'Nobody', sub: ranked.map(({q,v})=>{ const k = S.players.findIndex(x=>x.pid===q.id); return {label:q.name, note: f1(v)+(k>=0 && k!==i ? ' · '+lab(S.players[k].ip_at) : ''), radio:true, check:p.pid===q.id, run(){ assignPid(i, q.id); changed(true); }}; })});
  }
  items.push({sep:1}, {label: S.sel===i ? 'Shown in the player panel' : 'Open in the player panel', disabled: S.sel===i, run(){ select(i); }});
  const pid = savePid(p.pid) || (p.spid||0);
  if(HB && HB.sc && HB.sc.has(pid)) items.push({label:'Player profile', run(){ openProfile(pid); }});
  return items;
}
function squadMenu(id){
  const q = pool().find(x=>x.id===id); if(!q) return null;
  const at = S.players.findIndex(x=>x.pid===id);
  const items = [{h:q.name}, {label:'Play at', note: at>=0 ? lab(S.players[at].ip_at) : 'Not in the XI', sub: S.players.map((p,j)=>({label:lab(p.ip_at), note: (boardName(j) || 'Nobody')+' · '+f1(slotEff(q,j).both), radio:true, check:j===at, run(){ assignPid(j, id); changed(true); }}))}];
  const pid = savePid(id);
  if(HB && HB.sc && HB.sc.has(pid)) items.push({sep:1}, {label:'Player profile', run(){ openProfile(pid); }});
  return items;
}
function columnMenu(id, th){
  const cols = COLREG[id]; if(!cols) return null;
  const items = [{h:'Columns'}];
  cols.forEach((c,i)=>{ if(i===0) return; items.push({label:c.h, check:colOn(id,c), keep:true, run(){ (PREFS.cols[id] = PREFS.cols[id] || {})[colKey(c)] = !colOn(id,c); savePrefs(); renderTab(); }}); });
  items.push({sep:1}, {label:'Show default columns', disabled: !PREFS.cols[id], run(){ delete PREFS.cols[id]; savePrefs(); renderTab(); }});
  const btn = th && th.querySelector('button[data-k]');
  if(btn){
    const c = cols.find(x=>x.k===btn.dataset.k), txt = c && c.txt, nm = btn.textContent;
    items.splice(1, 0, {label:`Sort by ${nm}: ${txt ? 'A to Z' : 'high to low'}`, run(){ sortBy(btn, txt ? 1 : -1); }}, {label:`Sort by ${nm}: ${txt ? 'Z to A' : 'low to high'}`, run(){ sortBy(btn, txt ? -1 : 1); }}, {sep:1});
  }
  return items;
}
/* the tables already sort on a header click (first click: high to low, again: reverse), so sorting from the menu
   sets the direction and clicks the header for it */
function sortBy(btn, d){
  const st = btn.closest('#scoutView') ? scState : hubState;
  st.sort = {k:btn.dataset.k, d}; st.shown = 50;
  renderTab();
}
document.addEventListener('contextmenu', e=>{
  const g = e.target.closest && e.target.closest('g.pl[data-i]');
  if(g){ openMenu(e, pitchMenu(+g.dataset.i), g); return; }
  const sq = e.target.closest && e.target.closest('#sqList button[data-id]');
  if(sq){ const it = squadMenu(sq.dataset.id); if(it) openMenu(e, it, sq); return; }
  const th = e.target.closest && e.target.closest('thead[data-cols]');
  if(th){ const it = columnMenu(th.dataset.cols, e.target.closest('th')); if(it) openMenu(e, it, th.querySelector('button') || null); }
});

/* ================= YOUR SAVES, ON ANY DEVICE =================
   After a save is read, what the board took from it (tactics, squad, players, fixtures, scouting data) is packed,
   compressed and kept with this page as one file, so the page opens with it wherever you're signed in to Claude, phone
   included. The .fm file itself never leaves your computer. Each save file keeps its own copy (reading the same file
   again replaces it), so several saves can be kept and switched between, as far as the page's storage allows.
   The database holds one row per save (board/s_<name>) pointing at its file, and board/current names the one last
   opened. The file is a gzip of JSON, written as base64 text because the page's file storage takes text and images,
   not raw binary. Player and scouting rows are stored column by column, which compresses about a fifth better. */
const CLOUD_STAMP = 'half-space-cloud-stamp';
const CLOUD = {db:null, assets:null, doc:null, saves:[], usage:null, state:'', note:'', busy:''};
/* which kept save this device has open, and when it was read or opened here: {key, t} (older pages kept just the time).
   board/current says the same for the last save read or opened on any device; a newer one there is opened here too. */
const localStamp = () => { try{ const v = JSON.parse(localStorage.getItem(CLOUD_STAMP)); return v && typeof v==='object' ? {key:String(v.key||''), t:+v.t||0} : {key:'', t:+v||0}; }catch(e){ return {key:'', t:0}; } };
const setLocalStamp = (key, t) => { try{ localStorage.setItem(CLOUD_STAMP, JSON.stringify({key, t})); }catch(e){} };
const saveKey = file => 's_' + String(file||'save').replace(/\.fm$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);

/* rows keyed by id -> {ids (gaps between sorted ids), cols (one array per field)}, and back */
function toCols(obj){
  const ids = Object.keys(obj).map(Number).sort((a,b)=>a-b);
  let L = 0; ids.forEach(id=>{ if(obj[id].length>L) L = obj[id].length; });
  const cols = []; for(let i=0;i<L;i++) cols.push(ids.map(id=>obj[id][i]===undefined ? null : obj[id][i]));
  const gaps = []; let prev = 0; ids.forEach(id=>{ gaps.push(id-prev); prev = id; });
  return {gaps, cols};
}
function fromCols(c){
  const out = {}; let id = 0;
  c.gaps.forEach((g,k)=>{ id += g; const row = []; for(let i=0;i<c.cols.length;i++){ const v = c.cols[i][k]; if(v===null) break; row.push(v); } out[id] = row; });
  return out;
}
async function gzipB64(text){
  const buf = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let s = ''; for(let i=0;i<buf.length;i+=0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i+0x8000));
  return btoa(s);
}
async function unB64Gzip(b64){
  const bin = atob(b64.trim()), buf = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) buf[i] = bin.charCodeAt(i);
  return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
const fmtWhen = t => t ? new Date(t).toLocaleString('en-GB', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : '';
const fmtMB = b => (b/1048576).toFixed(b<10*1048576 ? 1 : 0) + ' MB';
function cloudShow(){
  const el = $('#svCloud'); if(!el) return;
  const cur = localStamp().key;
  const txt = CLOUD.state==='saving' ? 'Keeping this save on your board for your other devices…'
    : CLOUD.state==='loading' ? 'Opening your save from your board…'
    : CLOUD.state==='error' ? CLOUD.note
    : CLOUD.saves.length ? '' : CLOUD.db && CLOUD.assets ? 'Read a save and it\'s kept here for your other devices too. Each save file is kept separately.' : '';
  el.textContent = txt; el.hidden = !txt;
  const list = $('#svList'); if(!list) return;
  list.hidden = !CLOUD.saves.length;
  if(!CLOUD.saves.length){ list.innerHTML = ''; return; }
  const u = CLOUD.usage;
  list.innerHTML = `<div class="sec-h"><span class="lbl">Saves on your board</span>${u && u.maxBytes ? `<span class="sub">${fmtMB(u.bytes)} of ${fmtMB(u.maxBytes)} used</span>` : ''}</div>
    <ul class="svl">${CLOUD.saves.map(d=>{ const on = d.key===cur && S.save;
      return `<li${on ? ' class="on"' : ''}><div class="svl-t"><b>${esc(d.file || 'Save')}</b><small>${esc(d.club || '')}${d.club ? ' · ' : ''}read ${esc(fmtWhen(d.savedAt))} · ${fmtMB(d.bytes||0)}</small></div>
        ${on ? '<span class="xi">Showing</span>' : `<button class="btn" data-svopen="${esc(d.key)}"${CLOUD.busy ? ' disabled' : ''}>Open</button>`}
        <button class="btn" data-svrm="${esc(d.key)}" aria-label="Remove ${esc(d.file || 'save')} from your board"${CLOUD.busy ? ' disabled' : ''}>Remove</button></li>`; }).join('')}</ul>`;
  list.querySelectorAll('[data-svopen]').forEach(b=>b.addEventListener('click', ()=>cloudOpen(b.dataset.svopen)));
  list.querySelectorAll('[data-svrm]').forEach(b=>b.addEventListener('click', ()=>cloudRemove(b.dataset.svrm)));
}
async function cloudList(){
  if(!CLOUD.db) return;
  const snap = await CLOUD.db.collection('board').get();
  CLOUD.saves = snap.docs.filter(d=>d.id.startsWith('s_')).map(d=>Object.assign({key:d.id}, d.data())).filter(d=>d.asset).sort((a,b)=>b.savedAt-a.savedAt);
  try{ const l = await CLOUD.assets.list(); CLOUD.usage = l && l.usage; }catch(e){}
}
/* after a save is read: pack it and keep it under its file's name; the copy it replaces is removed */
async function cloudKeep(hub){
  if(!CLOUD.db || !CLOUD.assets) return;
  CLOUD.state = 'saving'; cloudShow();
  const key = saveKey(S.save.file);
  try{
    let squad = null; try{ squad = JSON.parse(localStorage.getItem(SQUAD_KEY)); }catch(e){}
    const savedAt = Date.now();
    const pack = {v:1, savedAt, save:S.save, squad, hub:Object.assign({}, hub, {pl:toCols(hub.pl), sc:toCols(hub.sc || {})})};
    const blob = new Blob([await gzipB64(JSON.stringify(pack))], {type:'text/plain'});
    /* room for it? (the copy it replaces will be freed afterwards, so count that too) */
    try{ const l = await CLOUD.assets.list(); CLOUD.usage = l && l.usage; }catch(e){}
    const prev = CLOUD.saves.find(d=>d.key===key), u = CLOUD.usage;
    if(u && u.maxBytes && u.bytes - (prev ? prev.bytes||0 : 0) + blob.size > u.maxBytes) throw {code:'full'};
    const up = await CLOUD.assets.upload(blob, {type:'text/plain'});
    const doc = {asset:up.id, savedAt, file:S.save.file.replace(/\.fm$/i,''), club:(S.squad && S.squad.club) || '', bytes:up.sizeBytes};
    const old = (await CLOUD.db.doc('board/'+key).get()).data();
    await CLOUD.db.doc('board/'+key).set(doc);
    await CLOUD.db.doc('board/current').set({key, savedAt, at:savedAt});
    if(old && old.asset && old.asset!==up.id){ try{ await CLOUD.assets.delete(old.asset); }catch(e){} }
    setLocalStamp(key, savedAt); CLOUD.state = ''; slLoad();
    await cloudList();
  }catch(e){
    setLocalStamp('', Date.now());        // what's open here isn't on the board, and was read after anything there
    CLOUD.state = 'error';
    CLOUD.note = e && e.code==='too_large' ? 'This save is too big to keep on your board (over 20 MB once compressed), so it stays on this device only.'
      : e && (e.code==='full' || e.code==='quota_or_state' || e.code==='quota_exceeded') ? 'Your board\'s storage is full, so this save stays on this device only. Remove a save below to make room, then read it again.'
      : 'Couldn\'t keep this save on your board just now, so it stays on this device only. Reading it again will try again.';
  }
  cloudShow();
}
/* fetch one kept save and make it the open one on this device */
async function cloudLoad(d, at){
  const res = await fetch('/_blob/' + d.asset); if(!res.ok) throw {code:'missing'};
  const pack = JSON.parse(await unB64Gzip(await res.text()));
  if(!pack || pack.v!==1 || !validSave(pack.save)) throw {code:'bad'};
  const hub = Object.assign({}, pack.hub, {pl:fromCols(pack.hub.pl), sc:fromCols(pack.hub.sc)});
  if(!validHub(hub)) throw {code:'bad'};
  S.save = pack.save; storeSave();
  HB = buildHub(hub); hubStore(hub);
  if(pack.squad && validCompact(pack.squad)){ S.squad = decodeSquad(pack.squad); S.team = 0; try{ localStorage.setItem(SQUAD_KEY, JSON.stringify(pack.squad)); }catch(e){} }
  setLocalStamp(d.key, at);
  hubState.comp = null; hubState.a = null; hubState.b = null;
  renderSaveSec(); applySaveTactic(S.save.pick); renderTab();
  toast(`Opened ${d.file || 'your save'}`);
}
/* on opening: if your board's last-opened save is a different or newer one than this device has, open it */
async function cloudCheck(){
  if(typeof HB!=='undefined' && HB) devLoad();
  if(!window.claude || typeof window.claude.use!=='function'){ cloudShow(); return; }     // a copy of the page opened outside Claude
  try{
    const [db, assets] = await Promise.all([claude.use('db'), claude.use('assets')]);
    CLOUD.db = db; CLOUD.assets = assets;
    if(!db){ cloudShow(); return; }
    const snap = await Promise.race([db.doc('board/current').get(), new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout'}), 10000))]);
    let cur = snap.exists ? snap.data() : null;
    /* the first version kept one save straight in board/current; give it its own row */
    if(cur && cur.asset && !cur.key && assets){
      const key = saveKey(cur.file); await db.doc('board/'+key).set({asset:cur.asset, savedAt:cur.savedAt, file:cur.file||'', club:cur.club||'', bytes:cur.bytes||0});
      cur = {key, savedAt:cur.savedAt, at:cur.savedAt}; await db.doc('board/current').set(cur);
      const ls = localStamp(); if(!ls.key && ls.t===cur.savedAt) setLocalStamp(key, ls.t);
    }
    await cloudList();
    const ls = localStamp(), d = cur && CLOUD.saves.find(x=>x.key===cur.key);
    const at = cur ? cur.at || cur.savedAt : 0;
    if(d && (at > ls.t || !S.save || !HB) && !saveBusy){
      CLOUD.state = 'loading'; cloudShow();
      await cloudLoad(d, at);
    }
    CLOUD.state = ''; slLoad(); devLoad();
  }catch(e){
    CLOUD.state = e && e.code==='timeout' ? '' : 'error';
    CLOUD.note = e && e.code==='missing' ? 'The save kept on your board couldn\'t be found. Read it again on your computer to keep it here.' : 'Couldn\'t open the saves kept on your board just now. Reload to try again.';
  }
  cloudShow();
}
async function cloudOpen(key){
  const d = CLOUD.saves.find(x=>x.key===key); if(!d || CLOUD.busy || saveBusy) return;
  CLOUD.busy = key; CLOUD.state = 'loading'; cloudShow();
  try{ const at = Date.now(); await cloudLoad(d, at); await CLOUD.db.doc('board/current').set({key, savedAt:d.savedAt, at}); CLOUD.state = ''; slLoad(); devLoad(); }
  catch(e){ CLOUD.state = 'error'; CLOUD.note = e && e.code==='missing' ? 'That save\'s file couldn\'t be found on your board. Read it again on your computer to keep it here.' : 'Couldn\'t open that save just now. Try again in a moment.'; }
  CLOUD.busy = ''; cloudShow();
}
/* removing one is your choice: its file is deleted for good; this device keeps whatever it has open */
async function cloudRemove(key){
  const d = CLOUD.saves.find(x=>x.key===key); if(!CLOUD.assets || !d || CLOUD.busy) return;
  CLOUD.busy = key; cloudShow();
  try{
    await CLOUD.db.doc('board/'+key).delete(); await CLOUD.assets.delete(d.asset);
    const cur = (await CLOUD.db.doc('board/current').get()).data();
    if(cur && cur.key===key) await CLOUD.db.doc('board/current').delete();
    toast(`Removed ${d.file || 'that save'} from your board${localStamp().key===key ? '. This device keeps its copy open' : ''}`);
    await cloudList();
  }catch(e){ toast('Couldn\'t remove it just now'); }
  CLOUD.busy = ''; cloudShow();
}

/* ================= CLUB COLOURS =================
   Primary and secondary colours for clubs in the top 100 men's leagues (Opta's rankings, November 2026): main home
   shirt colour, then the main contrast colour. Clubs whose colours weren't known are left out. Names are matched to
   the save's club names loosely (accents, "FC", "AFC" and the like ignored); reserve sides take the parent club's. */
const CLUB_COL_DATA = `Arsenal|EF0107|FFFFFF
Manchester City|6CABDD|1C2C5B
Liverpool|C8102E|FFFFFF
Brighton & Hove Albion|0057B8|FFFFFF
Bournemouth|DA291C|000000
Aston Villa|670E36|95BFE5
Leeds United|FFFFFF|1D428A
Brentford|E30613|FFFFFF
Manchester United|DA291C|FFFFFF
Tottenham Hotspur|FFFFFF|132257
Nottingham Forest|DD0000|FFFFFF
Chelsea|034694|FFFFFF
Everton|003399|FFFFFF
Newcastle United|241F20|FFFFFF
Fulham|FFFFFF|000000
Sunderland|EB172B|FFFFFF
Coventry City|59CBE8|FFFFFF
Crystal Palace|1B458F|C4122E
Ipswich Town|0044A9|FFFFFF
Hull City|F5A12D|000000
Barcelona|A50044|004D98
Real Madrid|FFFFFF|FEBE10
Atlético de Madrid|CB3524|FFFFFF
Real Betis|00954C|FFFFFF
Villarreal|FFE667|005187
Real Sociedad|0067B1|FFFFFF
Athletic Club|EE2523|FFFFFF
Celta de Vigo|8AC3EE|FFFFFF
Alavés|0761AF|FFFFFF
Rayo Vallecano|FFFFFF|E53027
Valencia|FFFFFF|000000
Sevilla|FFFFFF|D81920
Levante|B4053F|004B8D
Elche|FFFFFF|05642C
Espanyol|007FC8|FFFFFF
Deportivo de A Coruña|1B5CA8|FFFFFF
Osasuna|D91A21|0A346F
Racing de Santander|FFFFFF|00703C
Getafe|005999|FFFFFF
Málaga|6CB4E4|FFFFFF
Bayern München|DC052D|FFFFFF
Borussia Dortmund|FDE100|000000
RB Leipzig|FFFFFF|DD0741
Bayer 04 Leverkusen|E32221|000000
Freiburg|E2001A|000000
Stuttgart|FFFFFF|E32219
Hoffenheim|1961B5|FFFFFF
Werder Bremen|1D9053|FFFFFF
Eintracht Frankfurt|E1000F|000000
Augsburg|BA3733|46714D
Mainz 05|C3141E|FFFFFF
Elversberg|000000|FFFFFF
Köln|FFFFFF|ED1C24
Paderborn|005CA9|000000
Hamburger SV|FFFFFF|0A3F86
Borussia M'gladbach|FFFFFF|00A651
Union Berlin|EB1923|FFFFFF
Schalke 04|004D9D|FFFFFF
Internazionale|0068A8|000000
Como|003DA5|FFFFFF
Roma|8E1F2F|F0BC42
Juventus|000000|FFFFFF
Lazio|87D8F7|FFFFFF
Napoli|12A0D7|FFFFFF
Milan|FB090B|000000
Bologna|A21C26|1A2F48
Atalanta|1E71B8|000000
Fiorentina|482E92|FFFFFF
Frosinone|FFDE00|1E4FA0
Genoa|A31D23|002E5D
Torino|881F19|FFFFFF
Cagliari|A6192E|002350
Udinese|000000|FFFFFF
Monza|E2001A|FFFFFF
Sassuolo|00A752|000000
Lecce|FFED00|DA291C
Parma|FFFFFF|000000
Venezia|000000|F37021
Paris Saint-Germain|004170|DA291C
Monaco|E7192C|FFFFFF
Lille|E01E13|20325F
Olympique Lyonnais|FFFFFF|1C3F94
Lens|FFD100|E30613
Paris FC|13274F|FFFFFF
Rennes|E13327|000000
Olympique Marseille|FFFFFF|2FAEE0
Toulouse|6B3FA0|FFFFFF
Brest|E2001A|FFFFFF
Strasbourg|009FE3|FFFFFF
Lorient|F58113|000000
Nice|E2001A|000000
Auxerre|FFFFFF|1C4E9D
Le Mans|C8102E|F2C200
Troyes|0055A4|FFFFFF
Le Havre|87CEEB|002D72
Angers|000000|FFFFFF
Flamengo|C3281E|000000
Palmeiras|006437|FFFFFF
Cruzeiro|003B94|FFFFFF
Fluminense|9F022D|00613C
Vasco da Gama|000000|FFFFFF
Santos|FFFFFF|000000
RB Bragantino|FFFFFF|D0021B
Bahia|FFFFFF|0066B3
Athletico Paranaense|C8102E|000000
Corinthians|FFFFFF|000000
São Paulo|FFFFFF|E30613
Mirassol|FFDE00|00843D
Atlético Mineiro|000000|FFFFFF
Grêmio|0D80BF|000000
Botafogo|000000|FFFFFF
Internacional|E30613|FFFFFF
Vitória|E30613|000000
Coritiba|00544D|FFFFFF
Remo|0D1F5C|FFFFFF
Chapecoense|00853F|FFFFFF
Union Saint-Gilloise|FFD200|0055A4
Club Brugge|0067CE|000000
Anderlecht|4C2683|FFFFFF
Genk|0050A0|FFFFFF
Sporting Charleroi|000000|FFFFFF
Gent|0A4DA2|FFFFFF
Sint-Truiden|FFE500|0055A4
Standard Liège|D3001C|FFFFFF
Westerlo|FFE100|0066B3
Lommel|00843D|FFFFFF
Antwerp|E30613|FFFFFF
Zulte Waregem|E30613|00843D
Cercle Brugge|00843D|000000
Beveren|FFD100|0055A4
Mechelen|FFD100|E30613
OH Leuven|FFFFFF|009A44
Kortrijk|E30613|FFFFFF
RAAL La Louvière|00843D|FFFFFF
Boca Juniors|103F79|F3B229
River Plate|FFFFFF|E30613
Rosario Central|0047AB|FFDD00
Instituto|E30613|FFFFFF
Independiente Rivadavia|003DA5|FFFFFF
Argentinos Juniors|E30613|FFFFFF
Gimnasia La Plata|FFFFFF|002D72
Vélez Sarsfield|FFFFFF|003DA5
Lanús|800020|FFFFFF
Estudiantes|E30613|FFFFFF
Belgrano|6CB4E4|FFFFFF
Independiente|E30613|FFFFFF
Unión|E30613|FFFFFF
Barracas Central|E30613|FFFFFF
Platense|FFFFFF|5C3317
Tigre|1B3F8B|E30613
Huracán|FFFFFF|E30613
Defensa y Justicia|FFD100|00843D
Newell's Old Boys|E30613|000000
Racing Club|6CB4E4|FFFFFF
Atlético Tucumán|6CB4E4|FFFFFF
Gimnasia Mendoza|FFFFFF|000000
San Lorenzo|003DA5|E30613
Sarmiento|00843D|FFFFFF
Talleres de Córdoba|002D72|FFFFFF
Banfield|00843D|FFFFFF
Deportivo Riestra|000000|FFFFFF
Central Córdoba SdE|000000|FFFFFF
Aldosivi|FFD100|00843D
Benfica|E30613|FFFFFF
Sporting CP|00843D|FFFFFF
Porto|003DA5|FFFFFF
Sporting Braga|E30613|FFFFFF
Famalicão|FFFFFF|002D72
Santa Clara|E30613|FFFFFF
Gil Vicente|E30613|003DA5
Arouca|FFD100|003DA5
Vitória Guimarães|FFFFFF|000000
Alverca|E30613|FFFFFF
Moreirense|00843D|FFFFFF
Marítimo|00843D|E30613
Estrela|E30613|00843D
Casa Pia|000000|FFFFFF
Nacional|000000|FFFFFF
Estoril|FFD100|003DA5
Rio Ave|00843D|FFFFFF
Middlesbrough|E11B22|FFFFFF
Southampton|D71920|FFFFFF
West Ham United|7A263A|1BB1E7
Wolverhampton Wanderers|FDB913|231F20
Birmingham City|003B94|FFFFFF
West Bromwich Albion|122F67|FFFFFF
Norwich City|FFF200|00A650
Queens Park Rangers|1D5BA4|FFFFFF
Swansea City|FFFFFF|000000
Wrexham|E30613|FFFFFF
Sheffield United|EE2737|FFFFFF
Millwall|001D5E|FFFFFF
Portsmouth|001489|FFFFFF
Stoke City|E03A3E|FFFFFF
Blackburn Rovers|009EE0|FFFFFF
Lincoln City|E30613|FFFFFF
Bristol City|E21B23|FFFFFF
Burnley|6C1D45|99D6EA
Cardiff City|0070B5|FFFFFF
Bolton Wanderers|FFFFFF|263C7E
Charlton Athletic|E30613|FFFFFF
Derby County|FFFFFF|000000
Preston North End|FFFFFF|0A1E3F
Watford|FBEE23|ED2127
Galatasaray|A90432|FDB912
Fenerbahçe|002D72|FFED00
Beşiktaş|000000|FFFFFF
Trabzonspor|8B1D3F|6CB4E4
Göztepe|FFD100|E30613
İstanbul Başakşehir|F26522|0A2240
Rizespor|00843D|003DA5
Kasımpaşa|003DA5|FFFFFF
Amed|00843D|E30613
Kocaelispor|00843D|000000
Çorum|E30613|000000
Samsunspor|E30613|FFFFFF
Konyaspor|00843D|FFFFFF
Alanyaspor|F28C00|00843D
Erzurumspor|003DA5|FFFFFF
Gençlerbirliği|E30613|000000
Gaziantep|E30613|000000
Eyüpspor|6A1B9A|FFD100
PSV|ED1C24|FFFFFF
Ajax|FFFFFF|D2122E
Twente|E30613|FFFFFF
AZ|E30613|FFFFFF
Feyenoord|E30613|FFFFFF
Heerenveen|003DA5|FFFFFF
NEC|D7141A|00843D
Utrecht|E30613|FFFFFF
Groningen|00843D|FFFFFF
Fortuna Sittard|FFD100|00843D
Go Ahead Eagles|E30613|FFD100
Sparta Rotterdam|E30613|FFFFFF
Cambuur|FFD100|003DA5
Excelsior|E30613|000000
PEC Zwolle|003DA5|FFFFFF
Telstar|FFFFFF|E30613
ADO Den Haag|FFD100|00843D
Willem II|E30613|003DA5
Bodø / Glimt|FFD100|000000
Viking|003DA5|FFFFFF
Rosenborg|FFFFFF|000000
Molde|003DA5|FFFFFF
Brann|E30613|FFFFFF
Tromsø|E30613|FFFFFF
Lillestrøm|FFD100|000000
Fredrikstad|FFFFFF|E30613
Vålerenga|003DA5|E30613
Sandefjord|003DA5|FFFFFF
Sarpsborg 08|003DA5|FFFFFF
HamKam|00843D|FFFFFF
Aalesund|F28C00|003DA5
Kristiansund|003DA5|FFFFFF
Start|FFD100|000000
Toluca|E30613|FFFFFF
Cruz Azul|003DA5|FFFFFF
Guadalajara|E30613|FFFFFF
Club América|FFD100|003DA5
Pachuca|FFFFFF|003DA5
Monterrey|003DA5|FFFFFF
León|00843D|FFFFFF
Tigres UANL|FFD100|003DA5
Tijuana|E30613|000000
Pumas UNAM|002D62|C5A45B
Atlas|E30613|000000
Atlético San Luis|E30613|003DA5
Santos Laguna|00843D|FFFFFF
Querétaro|003DA5|000000
Necaxa|E30613|FFFFFF
Atlante|E30613|003DA5
Mazatlán|6A1B9A|FFFFFF
Puebla|FFFFFF|003DA5
Nashville SC|ECE83A|1F1646
Vancouver Whitecaps|FFFFFF|00245E
Columbus Crew|FEDD00|000000
Philadelphia Union|071B2C|B19B69
Dallas|E81F3E|2A4076
Inter Miami|F7B5CD|231F20
Charlotte|1A85C8|000000
Chicago Fire|AF2626|7CCDEF
St. Louis City|DD004A|0A1E2C
Los Angeles|000000|C39E6D
Cincinnati|F05323|263B80
Minnesota United|231F20|8CD2F4
Seattle Sounders|5D9741|005595
New England|0A2240|CE0E2D
Portland Timbers|00482B|D69A00
SJ Earthquakes|0067B1|000000
New York City|6CACE4|041E42
Real Salt Lake|B30838|013A81
Orlando City|633492|FDE192
LA Galaxy|00245D|FFD200
Houston Dynamo|FF6B00|101820
New York RB|ED1E36|23326A
Colorado Rapids|960A2C|9CC2EA
Toronto|B81137|455560
Atlanta United|80000A|000000
Austin|00B140|000000
DC United|000000|EF3E42
Montréal|0033A1|000000
Sporting KC|91B0D5|002F65
Lech Poznań|003DA5|FFFFFF
Legia Warszawa|FFFFFF|00843D
Wisła Kraków|E30613|FFFFFF
Raków Częstochowa|E30613|003DA5
Jagiellonia Białystok|FFD100|E30613
Piast Gliwice|003DA5|E30613
Pogoń Szczecin|003DA5|800020
Zagłębie Lubin|F28C00|00843D
GKS Katowice|FFD100|00843D
Motor Lublin|FFD100|003DA5
Widzew Łódź|E30613|FFFFFF
Cracovia|E30613|FFFFFF
Korona Kielce|FFD100|E30613
Śląsk Wrocław|00843D|FFFFFF
Radomiak Radom|00843D|FFFFFF
Wisła Płock|003DA5|FFFFFF
Atlético Nacional|00843D|FFFFFF
América de Cali|E30613|FFFFFF
Millonarios|003DA5|FFFFFF
Independiente Santa Fe|E30613|FFFFFF
Independiente Medellín|E30613|003DA5
Deportivo Cali|00843D|FFFFFF
Once Caldas|FFFFFF|000000
Deportes Tolima|8B1D3F|FFD100
Atlético Bucaramanga|FFD100|00843D
Junior|E30613|FFFFFF
Cúcuta Deportivo|E30613|000000
Deportivo Pasto|E30613|003DA5
Deportivo Pereira|FFD100|E30613
Independiente Valle|000000|003DA5
Macará|6CB4E4|FFFFFF
Universidad Católica|6CB4E4|FFFFFF
LDU Quito|FFFFFF|E30613
Aucas|FFD100|E30613
Emelec|003DA5|FFFFFF
Guayaquil City|6CB4E4|FFFFFF
Deportivo Cuenca|E30613|000000
Delfín|FFD100|003DA5
Técnico Universitario|E30613|FFFFFF
København|FFFFFF|003DA5
Midtjylland|000000|E30613
Nordsjælland|E30613|FFD100
Viborg|00843D|FFFFFF
AGF|FFFFFF|003DA5
Brøndby|FFD100|003DA5
OB|003DA5|FFFFFF
Horsens|FFD100|000000
Lyngby|003DA5|FFFFFF
Silkeborg|E30613|FFFFFF
Sønderjyske|6CB4E4|FFFFFF
Randers|003DA5|FFFFFF
Castellón|000000|FFFFFF
Almería|E30613|FFFFFF
Girona|E30613|FFFFFF
Mallorca|E30613|000000
Eibar|003DA5|800020
Burgos|FFFFFF|000000
Granada|E30613|FFFFFF
Las Palmas|FFD100|003DA5
Córdoba|00843D|FFFFFF
Real Oviedo|003DA5|FFFFFF
Sporting de Gijón|E30613|FFFFFF
Sabadell|003DA5|FFFFFF
Tenerife|FFFFFF|003DA5
Real Valladolid|6A1B9A|FFFFFF
Albacete|FFFFFF|E30613
FC Andorra|003DA5|E30613
Leganés|003DA5|FFFFFF
Cádiz|FFD100|003DA5
Celta de Vigo II|8AC3EE|FFFFFF
Real Sociedad II|0067B1|FFFFFF
Lugano|000000|FFFFFF
Sion|FFFFFF|E30613
Young Boys|FFD100|000000
St.Gallen|00843D|FFFFFF
Servette|800020|FFFFFF
Luzern|003DA5|FFFFFF
Thun|E30613|FFFFFF
Basel|E30613|003DA5
Zürich|FFFFFF|003DA5
Lausanne-Sport|003DA5|FFFFFF
Grasshoppers|003DA5|FFFFFF
Olympiakos Piraeus|E30613|FFFFFF
Panathinaikos|00843D|FFFFFF
AEK Athens|FFD100|000000
PAOK|000000|FFFFFF
Aris|FFD100|000000
OFI|000000|FFFFFF
Levadiakos|00843D|FFFFFF
Atromitos|003DA5|FFFFFF
Iraklis 1908|003DA5|FFFFFF
Asteras Tripolis|FFD100|003DA5
Panaitolikos|FFD100|003DA5
Slavia Praha|E30613|FFFFFF
Viktoria Plzeň|E30613|003DA5
Sparta Praha|A50021|003DA5
Slovan Liberec|003DA5|FFFFFF
Jablonec|00843D|FFFFFF
Sigma Olomouc|003DA5|FFFFFF
Mladá Boleslav|003DA5|FFFFFF
Hradec Králové|000000|FFFFFF
Teplice|FFD100|003DA5
Bohemians 1905|00843D|FFFFFF
Zbrojovka Brno|E30613|FFFFFF
Baník Ostrava|003DA5|FFFFFF
Zlín|FFD100|003DA5
LASK|000000|FFFFFF
Salzburg|FFFFFF|E30613
Rapid Wien|00843D|FFFFFF
Sturm Graz|000000|FFFFFF
Ried|00843D|000000
Austria Wien|6A1B9A|FFFFFF
SCR Altach|000000|FFFFFF
WSG Tirol|00843D|FFFFFF
Austria Lustenau|00843D|FFFFFF
Grazer AK|E30613|FFFFFF
Wolfsberger AC|000000|FFFFFF
Colo Colo|FFFFFF|000000
Universidad de Chile|003DA5|E30613
Coquimbo Unido|FFD100|000000
Deportes Concepción|6A1B9A|FFFFFF
O'Higgins|6CB4E4|FFFFFF
Audax Italiano|00843D|FFFFFF
Palestino|FFFFFF|00843D
La Serena|800020|FFFFFF
Ñublense|E30613|FFFFFF
Huachipato|003DA5|000000
Unión La Calera|E30613|FFFFFF
Cobresal|F28C00|FFFFFF
Universidad Concepción|FFD100|003DA5
Zenit|003DA5|FFFFFF
Krasnodar|00843D|000000
Spartak Moskva|E30613|FFFFFF
Dinamo Moskva|003DA5|FFFFFF
CSKA Moskva|E30613|003DA5
Baltika|003DA5|FFFFFF
Rostov|FFD100|003DA5
Rubin Kazan|800020|00843D
Lokomotiv Moskva|E30613|00843D
Krylya Sovetov|003DA5|FFFFFF
Akhmat Grozny|00843D|FFFFFF
Orenburg|003DA5|FFFFFF
Dinamo Makhachkala|003DA5|FFFFFF
Fakel|003DA5|FFFFFF
Dinamo Zagreb|003DA5|FFFFFF
Hajduk Split|FFFFFF|003DA5
Rijeka|FFFFFF|003DA5
Osijek|003DA5|FFFFFF
Olimpia|FFFFFF|000000
Cerro Porteño|003DA5|E30613
Nacional Asunción|FFFFFF|003DA5
Libertad|000000|FFFFFF
Club Guaraní|FFD100|000000
Sportivo Luqueño|FFD100|003DA5
Hertha BSC|003DA5|FFFFFF
Wolfsburg|65B32E|FFFFFF
Nürnberg|8B1D3F|000000
Magdeburg|003DA5|FFFFFF
Kaiserslautern|E30613|FFFFFF
Hannover 96|E30613|000000
Heidenheim|E30613|003DA5
St. Pauli|5A3825|FFFFFF
Arminia Bielefeld|003DA5|FFFFFF
Bochum|003DA5|FFFFFF
Dynamo Dresden|FFD100|000000
Darmstadt 98|003DA5|FFFFFF
Osnabrück|6A1B9A|FFFFFF
Holstein Kiel|003DA5|FFFFFF
Energie Cottbus|E30613|FFFFFF
Eintracht Braunschweig|FFD100|003DA5
Karlsruher SC|003DA5|FFFFFF
Greuther Fürth|00843D|FFFFFF
Sanfrecce Hiroshima|6A1B9A|FFFFFF
Tokyo|003DA5|E30613
Kashima Antlers|A50021|0A2240
Kashiwa Reysol|FFD100|000000
Vissel Kobe|A50021|000000
Yokohama F. Marinos|003DA5|FFFFFF
Kawasaki Frontale|6CB4E4|000000
Urawa Reds|E30613|000000
Kyoto Sanga|6A1B9A|FFFFFF
Gamba Osaka|003DA5|000000
Cerezo Osaka|E4007F|003DA5
Fagiano Okayama|A50021|FFFFFF
Nagoya Grampus|E30613|F28C00
V-Varen Nagasaki|003DA5|F28C00
JEF United|FFD100|00843D
Shimizu S-Pulse|F28C00|FFFFFF
Tokyo Verdy|00843D|FFFFFF
Mito Hollyhock|003DA5|FFFFFF
Avispa Fukuoka|003DA5|FFFFFF
Ferencváros|00843D|FFFFFF
Győri ETO|00843D|FFFFFF
Debrecen|E30613|FFFFFF
Paks|00843D|FFFFFF
Puskás|FFD100|003DA5
Újpest|6A1B9A|FFFFFF
Vasas|E30613|003DA5
Zalaegerszeg|003DA5|FFFFFF
MTK|003DA5|FFFFFF
Honvéd|E30613|000000
Hammarby|00843D|FFFFFF
Djurgården|003DA5|E30613
Sirius|003DA5|000000
Häcken|FFD100|000000
GAIS|00843D|000000
Elfsborg|FFD100|000000
Malmö FF|6CB4E4|FFFFFF
IFK Göteborg|003DA5|FFFFFF
Västerås|00843D|FFFFFF
AIK|000000|FFD100
Mjällby|FFD100|000000
Brommapojkarna|E30613|000000
Kalmar|E30613|FFFFFF
Halmstad|003DA5|FFFFFF
Degerfors|E30613|FFFFFF
Örgryte|E30613|003DA5
Peñarol|FFD100|000000
City Torque|6CB4E4|FFFFFF
Racing|00843D|FFFFFF
Wanderers|000000|FFFFFF
Defensor Sporting|6A1B9A|FFFFFF
Cerro|6CB4E4|FFFFFF
Danubio|FFFFFF|000000
Progreso|FFD100|E30613
Central Español|E30613|003DA5
Omonia Nicosia|00843D|FFFFFF
AEK Larnaca|00843D|FFD100
Apollon|003DA5|FFFFFF
Pafos|003DA5|FFFFFF
APOEL|FFD100|003DA5
Aris Limassol|00843D|FFFFFF
AEL|FFD100|003DA5
Anorthosis|003DA5|FFFFFF
Olympiakos Nicosia|000000|00843D
Nea Salamis|E30613|FFFFFF
Godoy Cruz|003DA5|FFFFFF
Temperley|6CB4E4|FFFFFF
Atlanta|FFD100|003DA5
Deportivo Morón|E30613|FFFFFF
San Martín San Juan|00843D|000000
Colón|E30613|000000
Chaco For Ever|000000|FFFFFF
Ferro Carril Oeste|00843D|FFFFFF
San Martín Tucumán|E30613|FFFFFF
Quilmes|FFFFFF|003DA5
Almirante Brown|FFD100|000000
All Boys|FFFFFF|000000
Chacarita Juniors|E30613|000000
Atlético Rafaela|6CB4E4|FFFFFF
Los Andes|E30613|FFFFFF
Patronato|E30613|000000
Defensores de Belgrano|E30613|000000
Nueva Chicago|00843D|000000
Racing Córdoba|6CB4E4|FFFFFF
Alianza Lima|003DA5|FFFFFF
Universitario|F2E6C9|800020
Melgar|E30613|000000
Sporting Cristal|6CB4E4|FFFFFF
Cienciano|E30613|FFFFFF
Sport Boys|E4007F|000000
Palermo|E4007F|000000
Modena|FFD100|003DA5
Pisa|000000|003DA5
Cremonese|E30613|8A8D8F
Hellas Verona|FFD100|003DA5
Mantova|E30613|FFFFFF
Avellino|00843D|FFFFFF
Ascoli|000000|FFFFFF
Cesena|FFFFFF|000000
Benevento|FFD100|E30613
Catanzaro|FFD100|E30613
Juve Stabia|FFD100|003DA5
Carrarese|FFD100|003DA5
Sampdoria|003DA5|FFFFFF
Südtirol|E30613|FFFFFF
Virtus Entella|6CB4E4|FFFFFF
Padova|FFFFFF|E30613
Vicenza|E30613|FFFFFF
Empoli|003DA5|FFFFFF
Arezzo|800020|FFFFFF
Stockport County|003DA5|FFFFFF
Luton Town|F78F1E|002D62
Huddersfield Town|0E63AD|FFFFFF
Oxford United|FFD100|002D62
Leicester City|003090|FDBE11
Bradford City|800020|FFB81C
Reading|004494|FFFFFF
Plymouth Argyle|00843D|FFFFFF
Stevenage|E30613|FFFFFF
Mansfield Town|FFD100|003DA5
MK Dons|FFFFFF|000000
Wycombe Wanderers|6CB4E4|0A2240
Sheffield Wednesday|003DA5|FFFFFF
Notts County|000000|FFFFFF
Cambridge United|FFB81C|000000
Leyton Orient|E30613|FFFFFF
Doncaster Rovers|E30613|FFFFFF
Wigan Athletic|003DA5|FFFFFF
Peterborough United|003DA5|FFFFFF
Blackpool|F68712|FFFFFF
Burton Albion|FFD100|000000
Barnsley|E30613|FFFFFF
AFC Wimbledon|003DA5|FFD100
Bromley|FFFFFF|000000
Al Hilal|003DA5|FFFFFF
Al Nassr|FFD100|003DA5
Al Qadsiah|E30613|FFD100
Al Ahli|00843D|FFFFFF
Al Ittihad|FFD100|000000
Al Ettifaq|00843D|E30613
Al Shabab|FFFFFF|000000
Al Taawoun|FFD100|000000
RSB Berkane|F28C00|000000
FAR Rabat|000000|E30613
Raja Casablanca|00843D|FFFFFF
Maghreb Fès|FFD100|000000
Kawkab Marrakech|E30613|FFFFFF
Wydad Casablanca|E30613|FFFFFF
Difaâ El Jadida|00843D|FFFFFF
Moghreb Tétouan|E30613|FFFFFF
Rangers|1B458F|FFFFFF
Celtic|00843D|FFFFFF
Heart of Midlothian|800020|FFFFFF
Falkirk|0A2240|FFFFFF
Dundee United|F28C00|000000
Hibernian|00843D|FFFFFF
Motherwell|FDB913|8B1D3F
St. Johnstone|003DA5|FFFFFF
Aberdeen|E30613|FFFFFF
Dundee|0A2240|FFFFFF
St. Mirren|000000|FFFFFF
Kilmarnock|003DA5|FFFFFF
Pyramids|003DA5|FFFFFF
Al Ahly|E30613|FFFFFF
Zamalek|FFFFFF|E30613
Al Masry|00843D|FFFFFF
Al Mokawloon|FFD100|000000
Deportivo Saprissa|6A1B9A|FFFFFF
Alajuelense|E30613|000000
Cartaginés|003DA5|FFFFFF
Herediano|FFD100|E30613
Saint-Étienne|00843D|FFFFFF
Montpellier|F28C00|0A2240
Reims|E30613|FFFFFF
Nancy|E30613|FFFFFF
Nantes|FFD100|00843D
Red Star|00843D|FFFFFF
Annecy|E30613|FFFFFF
Metz|8B1D3F|FFFFFF
Rodez|E30613|FFD100
Pau|FFD100|003DA5
Dijon|E30613|FFFFFF
Dunkerque|003DA5|FFFFFF
Guingamp|E30613|000000
Boulogne|E30613|000000
Laval|F28C00|000000
Grenoble|003DA5|FFFFFF
Clermont|E30613|003DA5
Sochaux|FFD100|003DA5
Maccabi Tel Aviv|FFD100|003DA5
Hapoel Be'er Sheva|E30613|FFFFFF
Hapoel Tel Aviv|E30613|FFFFFF
Beitar Jerusalem|FFD100|000000
Maccabi Haifa|00843D|FFFFFF
Maccabi Netanya|FFD100|000000
Hapoel Haifa|E30613|FFFFFF
Maccabi Petah Tikva|003DA5|FFFFFF
Hapoel Jerusalem|E30613|000000
Hapoel Ramat Gan|E30613|FFFFFF
Hapoel Petah Tikva|003DA5|FFFFFF
Bnei Sakhnin|E30613|FFFFFF
Bolívar|6CB4E4|FFFFFF
The Strongest|FFD100|000000
Oriente Petrolero|00843D|FFFFFF
Blooming|6CB4E4|FFFFFF
Jorge Wilstermann|E30613|FFFFFF
Universitatea Craiova|003DA5|FFFFFF
Dinamo Bucureşti|E30613|FFFFFF
Universitatea Cluj|000000|FFFFFF
Rapid Bucureşti|800020|FFFFFF
CFR Cluj|800020|FFFFFF
FCSB|E30613|003DA5
Petrolul 52|FFD100|003DA5
Farul Constanţa|003DA5|FFFFFF
UTA Arad|E30613|FFFFFF
Argeș|6A1B9A|FFFFFF
Deportivo Táchira|FFD100|000000
Carabobo|800020|FFFFFF
Caracas|E30613|FFFFFF
Belouizdad|E30613|FFFFFF
MC Alger|E30613|00843D
Kabylie|FFD100|00843D
USM Alger|E30613|000000
ES Sétif|000000|FFFFFF
CS Constantine|00843D|000000
Real Zaragoza|FFFFFF|003DA5
Villarreal II|FFE667|005187
Lugo|E30613|FFFFFF
Alcorcón|FFD100|003DA5
Real Murcia|E30613|FFFFFF
Atlético Madrileño|CB3524|FFFFFF
Real Madrid II|FFFFFF|FEBE10
Cartagena|000000|FFFFFF
Ponferradina|003DA5|FFFFFF
Hércules|003DA5|FFFFFF
Mirandés|E30613|000000
Racing de Ferrol|00843D|FFFFFF
Cultural Leonesa|FFFFFF|000000
Athletic Club II|EE2523|FFFFFF
Algeciras|E30613|FFFFFF
Real Unión|FFFFFF|000000
Huesca|003DA5|800020
Gimnàstic Tarragona|E30613|000000
Deportivo de A Coruña II|1B5CA8|FFFFFF
DAC 1904|FFD100|003DA5
Slovan Bratislava|6CB4E4|FFFFFF
Žilina|FFD100|00843D
Spartak Trnava|E30613|000000
Tondela|00843D|FFD100
Sporting CP II|00843D|FFFFFF
Benfica II|E30613|FFFFFF
Farense|000000|FFFFFF
Académica|000000|FFFFFF
Leixões|E30613|FFFFFF
Portimonense|000000|FFFFFF
Porto II|003DA5|FFFFFF
Qarabağ|000000|FFFFFF
Seoul|E30613|000000
Jeonbuk Motors|00843D|FFFFFF
Incheon United|003DA5|000000
Ulsan HD|003DA5|FFD100
Jeju FC|F28C00|FFFFFF
Pohang Steelers|E30613|000000
Levski Sofia|003DA5|FFFFFF
CSKA Sofia|E30613|FFFFFF
Ludogorets Razgrad|00843D|FFFFFF
Botev Plovdiv|FFD100|000000
Slavia Sofia|FFFFFF|000000
Al Ain|6A1B9A|FFFFFF
Al Wasl|FFD100|000000
Crvena zvezda|E30613|FFFFFF
Vojvodina|E30613|FFFFFF
Partizan|000000|FFFFFF
Shakhtar Donetsk|F28C00|000000
Dynamo Kyiv|FFFFFF|003DA5
Karpaty Lviv|00843D|FFFFFF
Municipal|E30613|003DA5
Cobreloa|F28C00|FFFFFF
Santiago Wanderers|00843D|FFFFFF
Unión Española|E30613|FFD100
Maribor|6A1B9A|FFFFFF
Olimpija|00843D|FFFFFF
Mura|000000|FFFFFF
Orlando Pirates|000000|FFFFFF
Mamelodi Sundowns|FFD100|003DA5
Kaizer Chiefs|FFD100|000000
AmaZulu|00843D|FFFFFF
Motagua|003DA5|FFFFFF
Real España|FFD100|000000
MSV Duisburg|003DA5|FFFFFF
Rot-Weiss Essen|E30613|FFFFFF
Fortuna Düsseldorf|E30613|FFFFFF
Hansa Rostock|003DA5|FFFFFF
Alemannia Aachen|FFD100|000000
Saarbrücken|003DA5|000000
Ingolstadt|000000|E30613
Jahn Regensburg|E30613|FFFFFF
Hoffenheim II|1961B5|FFFFFF
Waldhof Mannheim|003DA5|000000
Stuttgart II|FFFFFF|E32219
Juventude|00843D|FFFFFF
Fortaleza|003DA5|E30613
CRB|E30613|FFFFFF
Atlético Goianiense|E30613|000000
Criciúma|FFD100|000000
Vila Nova|E30613|FFFFFF
Sport Recife|E30613|000000
Goiás|00843D|FFFFFF
Cuiabá|FFD100|00843D
Ceará|000000|FFFFFF
Avaí|003DA5|FFFFFF
Náutico|E30613|FFFFFF
América Mineiro|00843D|000000
Ponte Preta|000000|FFFFFF
Esteghlal|003DA5|FFFFFF
Sepahan|FFD100|003DA5
Tractor|E30613|FFFFFF
Persepolis|E30613|FFFFFF
HJK|003DA5|FFFFFF
KuPS|FFD100|000000
Ilves|FFD100|00843D
TPS|000000|FFFFFF
Zrinjski|E30613|FFFFFF
Sarajevo|800020|FFFFFF
Velež|E30613|FFFFFF
Željezničar|003DA5|FFFFFF
Unión Magdalena|E30613|003DA5
Al Sadd|FFFFFF|000000
Al Gharafa|FFD100|003DA5
Atlético Morelia|E30613|FFD100
Tapatío|E30613|FFFFFF
Cruz Azul Hidalgo|003DA5|FFFFFF
Correcaminos UAT|F28C00|FFFFFF
Barnet|F28C00|000000
Salford City|E30613|FFFFFF
Chesterfield|003DA5|FFFFFF
Grimsby Town|000000|FFFFFF
Port Vale|FFFFFF|000000
Exeter City|E30613|FFFFFF
Walsall|E30613|FFFFFF
Crewe Alexandra|E30613|FFFFFF
York City|E30613|0A2240
Fleetwood Town|E30613|FFFFFF
Accrington Stanley|E30613|FFFFFF
Bristol Rovers|003DA5|FFFFFF
Oldham Athletic|003DA5|FFFFFF
Rotherham United|E30613|FFFFFF
Newport County|FFB81C|000000
Colchester United|003DA5|FFFFFF
Swindon Town|E30613|FFFFFF
Northampton Town|800020|FFFFFF
Shrewsbury Town|003DA5|FFD100
Tranmere Rovers|FFFFFF|003DA5
Gillingham|003DA5|FFFFFF
Cheltenham Town|E30613|FFFFFF
Crawley Town|E30613|FFFFFF
Rochdale|003DA5|000000
Beerschot|6A1B9A|FFFFFF
Gent II|0A4DA2|FFFFFF
Lierse SK|FFD100|000000
Genk II|0050A0|FFFFFF
Club Brugge II|0067CE|000000
Anderlecht II|4C2683|FFFFFF
Strømsgodset|003DA5|FFFFFF
Stabæk|003DA5|FFFFFF
Odd|000000|FFFFFF
Bohemians|E30613|000000
St Patrick's Athletic|E30613|FFFFFF
Shamrock Rovers|00843D|FFFFFF
Derry City|E30613|FFFFFF
Shelbourne|E30613|FFFFFF
Waterford|003DA5|FFFFFF
Dundalk|FFFFFF|000000
Galway United|800020|6CB4E4
Drogheda United|800020|6CB4E4
Sligo Rovers|E30613|FFFFFF
Melbourne City|6CABDD|FFFFFF
Sydney|6CB4E4|0A2240
Melbourne Victory|0A2240|FFFFFF
Western Sydney Wanderers|E30613|000000
Wellington Phoenix|FFD100|000000
Perth Glory|6A1B9A|F28C00
Brisbane Roar|F28C00|FFFFFF
Central Coast Mariners|FFD100|003DA5
Rouen|E30613|FFFFFF
Amiens|FFFFFF|000000
Caen|003DA5|E30613
Cannes|E30613|FFFFFF
Bastia|003DA5|FFFFFF
Valenciennes|E30613|FFFFFF
Kairat|FFD100|000000
Astana|6CB4E4|FFD100
Aktobe|E30613|FFFFFF
Xamax|E30613|000000
Olimpo|FFD100|000000
ES Tunis|E30613|FFD100
Club Africain|E30613|FFFFFF
CS Sfaxien|000000|FFFFFF
Etoile du Sahel|E30613|FFFFFF
Hearts of Oak|E30613|FFD100
Asante Kotoko|E30613|FFFFFF
BATE|FFD100|003DA5
Deportivo Alavés II|0761AF|FFFFFF
Recreativo Huelva|FFFFFF|003DA5
Numancia|E30613|003DA5
Barcelona II|A50044|004D98
Eibar II|003DA5|800020
Real Betis II|00954C|FFFFFF
Xerez|003DA5|FFFFFF
Espanyol II|007FC8|FFFFFF
Osasuna II|D91A21|0A346F
Girona II|E30613|FFFFFF
Real Oviedo II|003DA5|FFFFFF
Real Valladolid II|6A1B9A|FFFFFF
Racing Santander II|FFFFFF|00703C
Sevilla II|FFFFFF|D81920
Castellón II|000000|FFFFFF
Atlético Madrid III|CB3524|FFFFFF
Getafe II|005999|FFFFFF
Mallorca II|E30613|000000
Valencia II|FFFFFF|000000
Real Madrid III|FFFFFF|FEBE10
Tenerife II|FFFFFF|003DA5
Las Palmas II|FFD100|003DA5
Elche II|FFFFFF|05642C
Albacete II|FFFFFF|E30613
Real Murcia II|E30613|FFFFFF
Shkendija|E30613|000000
Vardar Skopje|E30613|000000
Víkingur Reykjavík|E30613|000000
KR|000000|FFFFFF
ÍA|FFD100|000000
Fram|003DA5|FFFFFF
Breidablik|00843D|FFFFFF
Stjarnan|003DA5|FFFFFF
Valur|E30613|FFFFFF
FH|000000|FFFFFF
KA|FFD100|003DA5
Polonia Warszawa|000000|FFFFFF
ŁKS Łódź|E30613|FFFFFF
Lechia Gdańsk|00843D|FFFFFF
Ruch Chorzów|003DA5|FFFFFF
Arka Gdynia|FFD100|003DA5
Stal Mielec|003DA5|FFFFFF
Kayserispor|E30613|FFD100
Bursaspor|00843D|FFFFFF
Fatih Karagümrük|E30613|000000
Antalyaspor|E30613|FFFFFF
Sivasspor|E30613|FFFFFF
İstanbulspor|FFD100|000000
Boluspor|E30613|FFFFFF
Dinamo Tbilisi|003DA5|FFFFFF
Dynamos|003DA5|FFFFFF
CAPS United|00843D|FFFFFF
Highlanders|000000|FFFFFF`;
let CLUB_COL_MAP = null;
const clubKey = n => String(n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/\./g,'').replace(/[^a-z0-9 ]+/g,' ')
  .split(/\s+/).filter(w=>w && !CLUB_NOISE.has(w)).map(w=>CLUB_ALIAS[w] || w).join(' ');
const CLUB_ALIAS = {moscow:'moskva', kiev:'kyiv', munich:'munchen', lisbon:'lisboa', belgrade:'beograd', prague:'praha', bucharest:'bucuresti', warsaw:'warszawa'};
const CLUB_NOISE = new Set(['fc','afc','cf','sc','ac','cd','ud','sd','club','de','del','la','el','futbol','football','calcio','sv','vfl','vfb','fk','sk','if','bk','the','1','sad','ssc','as','us','rc','rcd','ca','cr','se','ec','ii','iii','b','u21','u23','reserves','fbc','kv','krc','nk','hnk','gnk','ofk','pfc','csd']);
const CLUB_FAMILY = new Set(['women','womens','frauen','femenino','femenil','femminile','feminin','feminines','dames','ladies','wfc','under','youth','academy','w']);
function clubColMap(){
  if(CLUB_COL_MAP) return CLUB_COL_MAP;
  const list = CLUB_COL_DATA.split('\n').map(l=>{ const [n, a, b] = l.split('|'); const k = clubKey(n); return {k, t:k.split(' '), v:['#'+a, '#'+b]}; });
  const exact = new Map(), byWord = new Map();
  list.forEach((e,i)=>{ if(!exact.has(e.k)) exact.set(e.k, i); e.t.forEach(w=>{ if(!byWord.has(w)) byWord.set(w, []); byWord.get(w).push(i); }); });
  return CLUB_COL_MAP = {list, exact, byWord, byName:null, hub:null};
}
/* An exact match (full or short name) always counts. A loose match ("Sport Lisboa e Benfica" for "Benfica") counts
   only when no other club in the save could claim the same entry, so "Stalybridge Celtic" doesn't take Celtic's
   colours and three different Unions don't take one Unión's. */
function clubColIndex(){
  const M = clubColMap();
  if(M.hub===HB && M.byName) return M.byName;
  const byName = new Map(), exactClaimed = new Set(), claims = new Map(), loose = [];
  const words = nm => new Set(clubKey(nm).split(' ').filter(Boolean));
  const cands = nm => { const w = words(nm); if(!w.size) return [];
    const pool = new Set(); w.forEach(x=>(M.byWord.get(x) || []).forEach(i=>pool.add(i)));
    return [...pool].filter(i=>{ const t = M.list[i].t; return t.every(x=>w.has(x)) || [...w].every(x=>t.includes(x)); }); };
  /* a club's women's, reserve and youth sides are the same club when it comes to claiming colours */
  const family = n => clubKey(n).split(' ').filter(x=>!CLUB_FAMILY.has(x) && !/^u?\d\d$/.test(x)).join(' ');
  HB.clubs.forEach(([long, short], id)=>{
    const ex = [long, short].map(n=>M.exact.get(clubKey(n))).find(i=>i!==undefined);
    if(ex!==undefined){ exactClaimed.add(ex); [long, short].forEach(n=>{ if(n) byName.set(n, M.list[ex].v); }); return; }
    const c = [...new Set([...cands(long), ...cands(short)])];
    if(!c.length || new Set(c.map(i=>M.list[i].v.join())).size!==1) return;
    c.forEach(i=>{ if(!claims.has(i)) claims.set(i, new Set()); claims.get(i).add(family(long)); });
    loose.push([long, short, c]);
  });
  loose.forEach(([long, short, c])=>{ if(c.every(i=>!exactClaimed.has(i) && claims.get(i).size===1)) [long, short].forEach(n=>{ if(n && !byName.has(n)) byName.set(n, M.list[c[0]].v); }); });
  M.hub = HB; M.byName = byName; return byName;
}
function clubColours(name){
  if(!name) return null;
  if(typeof HB!=='undefined' && HB && HB.clubs) return clubColIndex().get(name) || null;
  const M = clubColMap(), i = M.exact.get(clubKey(name));       // no save read yet: exact names only
  return i===undefined ? null : M.list[i].v;
}

/* ================= TACTIC REPORT =================
   Three questions, answered from this season's matches in the save:
   1. Is it working? Results against what a squad of your strength would expect against the opponents you've played.
      The expectation comes from every result in the save: goals for each side are fitted as
      exp(a + c × (own strength − opponent's strength) + h × home), a Poisson model, and expected points add up the
      chances of each scoreline. Strength is the average CA of a team's 16 best players.
   2. Does it play the way it's set up? Your team's numbers per 90 against teams that faced opposition near your
      level, set beside the instructions that should move them.
   3. Who is doing well in it? Each player in the XI ranked against comparable players, weighted for his role.
   The save doesn't record which tactic was used in each match, so the numbers are the whole season's. */

const isFriendly = comp => /friendly|testimonial/i.test((HB.comps.get(comp) || [''])[0]);
/* every played competitive fixture where both teams' strengths are known */
function strengthFixtures(){
  const out = [];
  HB.fx.forEach(f=>{ if(!f.played || isFriendly(f.comp)) return;
    const a = HB.ts.get(f.home), b = HB.ts.get(f.away); if(!a || !b || a[0]<=0 || b[0]<=0) return;
    out.push({f, sh:a[0], sa:b[0]}); });
  return out;
}
/* Poisson regression for goals, by Newton's method on (a, c, h) */
function fitGoalModel(){
  if(HB._gm) return HB._gm;
  const rows = [];
  strengthFixtures().forEach(({f, sh, sa})=>{ rows.push([sh-sa, 1, f.hg]); rows.push([sa-sh, 0, f.ag]); });
  if(rows.length<400) return HB._gm = null;
  let a = Math.log(rows.reduce((s,r)=>s+r[2],0)/rows.length), c = .018, h = .1;
  for(let it=0; it<25; it++){
    const g = [0,0,0], H = [[0,0,0],[0,0,0],[0,0,0]];
    rows.forEach(([d, home, y])=>{ const x = [1, d, home], mu = Math.exp(a + c*d + h*home);
      for(let i=0;i<3;i++){ g[i] += (y-mu)*x[i]; for(let j=0;j<3;j++) H[i][j] += mu*x[i]*x[j]; } });
    const st = solve3(H, g); if(!st) break;
    a += st[0]; c += st[1]; h += st[2];
    if(Math.abs(st[0])+Math.abs(st[1])+Math.abs(st[2]) < 1e-8) break;
  }
  return HB._gm = {a, c, h, n:rows.length/2};
}
function solve3(A, b){
  const M = A.map((r,i)=>[...r, b[i]]);
  for(let i=0;i<3;i++){
    let p = i; for(let k=i+1;k<3;k++) if(Math.abs(M[k][i])>Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]]; if(Math.abs(M[i][i])<1e-12) return null;
    for(let k=0;k<3;k++){ if(k===i) continue; const f = M[k][i]/M[i][i]; for(let j=i;j<4;j++) M[k][j] -= f*M[i][j]; }
  }
  return M.map((r,i)=>r[3]/r[i]);
}
function poissonPts(lf, la){
  const P = (l, k) => { let v = Math.exp(-l); for(let i=1;i<=k;i++) v *= l/i; return v; };
  let w = 0, d = 0;
  for(let x=0;x<=10;x++){ const px = P(lf, x); for(let y=0;y<=10;y++){ const p = px*P(la, y); if(x>y) w += p; else if(x===y) d += p; } }
  return 3*w + d;
}
/* your season against expectation */
function tacticResults(){
  const m = fitGoalModel(); if(!m) return null;
  const club = HB.club, rows = [];
  strengthFixtures().forEach(({f, sh, sa})=>{
    if(f.home!==club && f.away!==club) return;
    const home = f.home===club, d = home ? sh-sa : sa-sh;
    const lf = Math.exp(m.a + m.c*d + m.h*(home?1:0)), la = Math.exp(m.a - m.c*d + m.h*(home?0:1));
    const gf = home ? f.hg : f.ag, ga = home ? f.ag : f.hg;
    rows.push({f, lf, la, xp:poissonPts(lf, la), gf, ga, pts: gf>ga ? 3 : gf===ga ? 1 : 0, opp: home ? sa : sh});
  });
  if(!rows.length) return null;
  const n = rows.length, sum = k => rows.reduce((s,r)=>s+r[k],0);
  /* how far points per game can drift by chance over n matches: about 1.2 / sqrt(n) for one standard deviation */
  return {n, pts:sum('pts'), xp:sum('xp'), gf:sum('gf'), ga:sum('ga'), xgf:sum('lf'), xga:sum('la'), opp:sum('opp')/n, sd:1.2/Math.sqrt(n), m};
}

/* ---- team style ---- */
const STYLE = [
  {k:'passes', name:'Passes completed', per90:true, f:t=>t.passC},
  {k:'passp', name:'Pass completion', pct:true, f:t=>t.passA ? t.passC/t.passA : null},
  {k:'progShare', name:'Progressive passes per 100 completed', f:t=>t.passC && t.x2 ? t.prog*100/t.passC : null},
  {k:'drb', name:'Dribbles', per90:true, f:t=>t.drb},
  {k:'shots', name:'Shots', per90:true, f:t=>t.shots},
  {k:'xgShot', name:'xG per shot', f:t=>t.shots ? t.xg/t.shots : null},
  {k:'xg', name:'xG', per90:true, f:t=>t.xg},
  {k:'kp', name:'Key passes', per90:true, f:t=>t.x2 ? t.kp : null},
  {k:'hdr', name:'Headers won', per90:true, f:t=>t.x2 ? t.hdrW : null},
  {k:'tkl', name:'Tackles won', per90:true, f:t=>t.tklW},
  {k:'int', name:'Interceptions', per90:true, f:t=>t.x2 ? t.int : null},
  {k:'clr', name:'Clearances', per90:true, f:t=>t.x2 ? t.clr : null},
  {k:'fouls', name:'Fouls', per90:true, f:t=>t.fouls},
];
/* team totals from its players: matches' worth of minutes = player minutes / 11 */
function teamTotals(){
  if(HB._tt) return HB._tt;
  const T = new Map();
  HB.pl.forEach(p=>{ if(!p.mins) return; const team = perfTeam(p.pid, p, HB.sc.get(p.pid));
    let t = T.get(team); if(!t){ t = {team, sex:sexOf(p.pid), mins:0, x2:true, passA:0, passC:0, prog:0, drb:0, shots:0, xg:0, kp:0, hdrW:0, tklW:0, int:0, clr:0, fouls:0}; T.set(team, t); }
    t.mins += p.mins; if(!p.x2) t.x2 = false;
    ['passA','passC','prog','drb','shots','xg','kp','hdrW','tklW','int','clr','fouls'].forEach(k=>{ t[k] += p[k]||0; }); });
  return HB._tt = T;
}
const styleVal = (d, t) => { const v = d.f(t); if(v===null || !isFinite(v)) return null; return d.per90 ? v*90/(t.mins/11) : v; };
/* your team's style numbers, each as a percentile among teams whose opposition was near your level */
function teamStyle(){
  const T = teamTotals(), mine = T.get(HB.club), my = teamLevel(HB.club);
  if(!mine || !my) return null;
  const peers = [...T.values()].filter(t=>{ if(t.team===HB.club || t.mins<9000 || t.sex!==mine.sex) return false; const l = teamLevel(t.team); return l && Math.abs(l.level-my.level)<=PERF_BAND; });
  if(peers.length<12) return null;
  const rows = STYLE.map(d=>{ const v = styleVal(d, mine); if(v===null) return null;
    const pool = peers.map(t=>styleVal(d, t)).filter(x=>x!==null).sort((a,b)=>a-b);
    return pool.length<12 ? null : {d, v, pc:pctIn(pool, v), med:pool[Math.floor(pool.length/2)]}; }).filter(Boolean);
  return {rows, peers:peers.length, level:my.level, by:Object.fromEntries(rows.map(r=>[r.d.k, r]))};
}
/* Instructions with a measurable footprint: when set, which way the numbers should lean */
const INS_CHECKS = [
  {when:e=>e.dir<=1, label:e=>`Passing Directness: ${INS_BY.dir.o[e.dir]}`, k:'passes', want:'high'},
  {when:e=>e.dir<=1, label:e=>`Passing Directness: ${INS_BY.dir.o[e.dir]}`, k:'progShare', want:'low'},
  {when:e=>e.dir>=3, label:e=>`Passing Directness: ${INS_BY.dir.o[e.dir]}`, k:'progShare', want:'high'},
  {when:e=>e.dir>=3, label:e=>`Passing Directness: ${INS_BY.dir.o[e.dir]}`, k:'passes', want:'low'},
  {when:e=>e.bus===0, label:()=>'Build-Up Strategy: Play Through Press', k:'passp', want:'high'},
  {when:e=>e.bus===2, label:()=>'Build-Up Strategy: Bypass Press', k:'hdr', want:'high'},
  {when:e=>e.drib===2, label:()=>'Dribbling: Encourage', k:'drb', want:'high'},
  {when:e=>e.drib===0, label:()=>'Dribbling: Discourage', k:'drb', want:'low'},
  {when:e=>e.sfd===2, label:()=>'Shots From Distance: Encourage', k:'xgShot', want:'low'},
  {when:e=>e.sfd===0, label:()=>'Shots From Distance: Discourage', k:'xgShot', want:'high'},
  {when:e=>e.pat===2, label:()=>'Patience: Work Ball Into Box', k:'xgShot', want:'high'},
  {when:e=>e.pat===0, label:()=>'Patience: Hit Early Crosses', k:'hdr', want:'high'},
  {when:e=>e.loe===0 || e.trig>=3, label:e=>e.loe===0 ? 'Line of Engagement: High Press' : `Trigger Press: ${INS_BY.trig.o[e.trig]}`, k:'tkl', want:'high'},
  {when:e=>e.loe===0 || e.trig>=3, label:e=>e.loe===0 ? 'Line of Engagement: High Press' : `Trigger Press: ${INS_BY.trig.o[e.trig]}`, k:'int', want:'high'},
  {when:e=>e.loe===2, label:()=>'Line of Engagement: Low Block', k:'clr', want:'high'},
  {when:e=>e.tack===2, label:()=>'Tackling: Get Stuck In', k:'fouls', want:'high'},
  {when:e=>e.tack===0, label:()=>'Tackling: Stay On Feet', k:'fouls', want:'low'},
];
function insChecks(style){
  const e = effIns(), out = [];
  INS_CHECKS.forEach(c=>{ if(!c.when(e)) return; const r = style.by[c.k]; if(!r) return;
    const ok = c.want==='high' ? r.pc>=60 : r.pc<=40, against = c.want==='high' ? r.pc<=35 : r.pc>=65;
    out.push({ins:c.label(e), r, want:c.want, state: ok ? 'ok' : against ? 'against' : 'flat'}); });
  return out;
}
const fmtStyle = r => r.d.pct ? (r.v*100).toFixed(1)+'%' : r.d.k==='xgShot' ? r.v.toFixed(3) : r.v.toFixed(r.v<10 ? 2 : 1);
/* a style percentile is neither good nor bad on its own, so it isn't coloured */
function pctBar(pc){ const v = Math.max(0, Math.min(100, pc)); return `<span class="pbar"><i style="width:${v.toFixed(0)}%"></i></span><b>${Math.round(pc)}</b>`; }

/* the whole report, for the Team tab */
function tacticReport(){
  if(!HB || !HB.ts || !HB.ts.size) return `<section class="card span12"><div class="sec-h"><span class="lbl">Tactic report</span></div><p class="small">Load your save again to build this. It needs the strength of each team, which older loads didn't keep.</p></section>`;
  const R = tacticResults(), st = teamStyle();
  const tacName = S.save && S.save.tactics[S.save.pick] ? S.save.tactics[S.save.pick].name : 'the tactic on the board';
  let verdict = '';
  if(R){
    const ppg = R.pts/R.n, xppg = R.xp/R.n, diff = ppg - xppg, z = diff/R.sd;
    const word = z>=1.5 ? 'well above' : z>=.75 ? 'above' : z<=-1.5 ? 'well below' : z<=-.75 ? 'below' : 'in line with';
    verdict = `<section class="card span12 report">
      <div class="sec-h"><span class="lbl">Is the tactic working?</span><span class="sub">${R.n} competitive matches with known opponents</span></div>
      <dl class="kpis">
        <div><dt>Points a game</dt><dd>${ppg.toFixed(2)}<small>expected ${xppg.toFixed(2)} for your squad</small></dd></div>
        <div><dt>Against expectation</dt><dd class="${z>=.75 ? 'hi' : z<=-.75 ? 'lo' : ''}">${signed(diff, 2)}<small>points a game · ${word}</small></dd></div>
        <div><dt>Goals for a game</dt><dd>${(R.gf/R.n).toFixed(2)}<small>expected ${(R.xgf/R.n).toFixed(2)}</small></dd></div>
        <div><dt>Goals against a game</dt><dd>${(R.ga/R.n).toFixed(2)}<small>expected ${(R.xga/R.n).toFixed(2)}</small></dd></div>
      </dl>
      <p class="small">Expected is what a squad of your strength (${hideHidden() ? 'its' : `${Math.round(HB.ts.get(HB.club)[0])} CA,`} top 16 averaged) gets against the opponents you've actually played, from a model fitted to all ${Math.round(R.m.n).toLocaleString('en-GB')} results in the save: each 10 points of strength gap is worth ${Math.round((Math.exp(R.m.c*10)-1)*100)}% more goals, and home advantage ${Math.round((Math.exp(R.m.h)-1)*100)}%. Over ${R.n} matches, chance alone moves points a game by about ±${R.sd.toFixed(2)}, so ${Math.abs(z)<.75 ? 'this is within normal variation' : Math.abs(z)<1.5 ? 'this is a real but modest difference' : 'this is unlikely to be luck alone'}. The save doesn't record which tactic each match used: this is the season as a whole, with ${esc(tacName)} as the active tactic.</p></section>`;
  }
  let style = '';
  if(st){
    const checks = insChecks(st);
    const STATE = {ok:['hi','Shows in the numbers'], flat:['','Not clearly visible'], against:['lo','Numbers lean the other way']};
    style = `<section class="card span6"><div class="sec-h"><span class="lbl">How you play</span><span class="sub">Per 90, against ${st.peers} teams at your level</span></div>
      ${tableHTML([{h:'', txt:true, f:r=>esc(r.d.name)}, {h:'Yours', f:r=>fmtStyle(r)}, {h:'Typical', f:r=>fmtStyle(Object.assign({}, r, {v:r.med}))}, {h:'Percentile', txt:true, f:r=>pctBar(r.pc)}], st.rows)}
      <p class="small">Teams whose opposition averaged within ${PERF_BAND} of yours in strength. 50 is the middle of them.</p></section>
      <section class="card span6"><div class="sec-h"><span class="lbl">Does it play the way it's set up?</span><span class="sub">Instructions on the board with a footprint in the data</span></div>
      ${checks.length ? tableHTML([{h:'Instruction', txt:true, f:c=>esc(c.ins)}, {h:'Should push', txt:true, f:c=>`${esc(c.r.d.name)} ${c.want==='high' ? 'up' : 'down'}`}, {h:'Percentile', txt:true, f:c=>pctBar(c.r.pc)}, {h:'', txt:true, f:c=>`<span class="${STATE[c.state][0]}">${STATE[c.state][1]}</span>`}], checks)
        : '<p class="small">None of the instructions on the board has a clear footprint in these numbers (for example Passing Directness, Dribbling, Shots From Distance, Line of Engagement, Trigger Press or Tackling).</p>'}
      <p class="small">An instruction that doesn't show may be outweighed by the players: a Bypass Press side without aerial forwards won't win many headers. The instructions are the board's current ones${S.save ? ', read from your save' : ''}.</p></section>`;
  }
  /* the XI against comparable players */
  const xi = S.players.map((q,i)=>{ const pid = savePid(q.pid), p = pid && HB.pl.get(pid); if(!p) return null; const d = perfScore(p, i, true); return {i, p, d}; }).filter(Boolean);
  const best = d => d.rows.slice().sort((a,b)=>b.pc-a.pc), name = m => PERF_METRICS[m].name.replace(' per 90','');
  const xiRows = xi.filter(x=>x.d.score!==null);
  const xiHTML = `<section class="card span12"><div class="sec-h"><span class="lbl">Your XI against comparable players</span><span class="sub">Percentiles this season, weighted for each player's role</span></div>
    ${xiRows.length ? tableHTML([
      {h:'Position', txt:true, f:x=>`<b>${slotLabel(x.i)}</b> <small class="muted">${esc(slotRoles(x.i))}</small>`},
      {h:'Player', txt:true, f:x=>pLink(x.p.pid, x.p.name)}, {h:'Mins', f:x=>x.p.mins.toLocaleString('en-GB')},
      {h:'Performance', f:x=>`<b class="${perfBand(x.d.score)}">${Math.round(x.d.score)}</b>${x.d.small ? ' <small class="muted">small sample</small>' : ''}`},
      {h:'Best at', txt:true, f:x=>best(x.d).slice(0,2).map(r=>`${esc(name(r.m))} <b class="${perfBand(r.pc)}">${Math.round(r.pc)}</b>`).join(' · ')},
      {h:'Weakest at', txt:true, f:x=>best(x.d).slice(2).slice(-2).reverse().map(r=>`${esc(name(r.m))} <b class="${perfBand(r.pc)}">${Math.round(r.pc)}</b>`).join(' · ') || '–'},
    ], xiRows) : '<p class="small">No one in the XI on the board has 450+ minutes this season yet.</p>'}
    <p class="small">Each player is ranked against players of the same position whose opposition was near your level, with their numbers moved to your level (click a name for his profile and the workings). The weights follow the position, and what each role in your tactic asks for counts once more. ${ROLE_TILT_NOTE}</p></section>`;
  return verdict + style + xiHTML;
}
/* one line for the Tactics tab: the season's evidence next to the estimates */
function tacticEvidence(){
  if(!HB || !HB.ts || !HB.ts.size) return '';
  const R = tacticResults(); if(!R) return '';
  const diff = R.pts/R.n - R.xp/R.n, z = diff/R.sd;
  return `From this season's ${R.n} matches: ${(R.pts/R.n).toFixed(2)} points a game against ${(R.xp/R.n).toFixed(2)} expected for your squad (${signed(diff,2)}, ${Math.abs(z)<.75 ? 'within normal variation' : diff>0 ? 'above expectation' : 'below expectation'}). See the Team tab for the full report.`;
}

/* ================= DESK LAYOUT =================
   On a 16:9 monitor the Tactics tab fills the window with no page scrolling: the pitch sits in the middle, sized to the
   window's height, and the panels stand in columns either side, each scrolling on its own if it must. The wider the
   window, the more columns; when there are more panels than columns, a column holds several as tabs. Below about
   1150 × 620 the page goes back to one scrolling column of sections (phones, tablets, small windows). */
const DOCK_KEY = 'half-space-dock-v1';
const PANEL_T = {save:'Save', squad:'Squad', shape:'Shape', ins:'Instructions', player:'Player', read:'Read-outs'};
/* most columns first; the first that leaves the pitch its room is used */
const DESKS = [
  [['save','shape'], ['squad'], ['ins'], 'pitch', ['player'], ['read']],
  [['save','squad','shape'], ['ins'], 'pitch', ['player'], ['read']],
  [['save','squad','shape'], ['ins'], 'pitch', ['player','read']],
  [['save','squad','shape','ins'], 'pitch', ['player','read']],
];
const DOCK = {mode:'', desk:-1, panels:{}, used:{}};
try{ const u = JSON.parse(localStorage.getItem(DOCK_KEY)); if(u && typeof u==='object') Object.entries(u).forEach(([k,v])=>{ if(k in PANEL_T && typeof v==='number') DOCK.used[k] = v; }); }catch(e){}

/* wrap the existing sections into panels once; their listeners move with them */
function dockPanels(){
  const ctl = $('#tacticsView .controls'), side = $('#tacticsView .side');
  const secs = [...ctl.children], ss = [...side.children];
  const mk = (k, els) => { const p = document.createElement('div'); p.className = 'panel'; p.dataset.p = k; els.forEach(e=>p.appendChild(e)); return p; };
  const at = id => secs.find(s=>s.id===id);
  const ex = secs.find(s=>s.querySelector('#presets')), fm = secs.find(s=>s.querySelector('#ipForm')), tw = secs.find(s=>s.querySelector('#tweaks'));
  DOCK.panels = {
    save:mk('save', [at('saveSec')]), squad:mk('squad', [at('squadSec')]), shape:mk('shape', [fm, ex, at('oppSec')]),
    ins:mk('ins', [at('insHost'), tw]), player:mk('player', [ss[0]]), read:mk('read', ss.slice(1)),
  };
}
function dockMode(){
  const W = window.innerWidth, H = window.innerHeight;
  if(W < 1150 || H < 620) return {mode:'flow'};
  const dw = 330, gap = 14, pad = 32, pitch = Math.max(300, (H - 260) * 680 / 1050) + 24;
  for(let i=0;i<DESKS.length;i++){ const n = DESKS[i].length - 1; if(n*dw + (n+1)*gap + pad + pitch <= W) return {mode:'desk', desk:i}; }
  return {mode:'flow'};
}
function dockLayout(force){
  if(!DOCK.panels.save) dockPanels();
  const m = dockMode();
  if(!force && m.mode===DOCK.mode && m.desk===DOCK.desk && m.mode!=='desk'){ return; }
  if(!force && m.mode===DOCK.mode && m.desk===DOCK.desk){ dockCols(); dockFit(); return; }
  DOCK.mode = m.mode; DOCK.desk = m.mode==='desk' ? m.desk : -1;
  const grid = $('#tacticsView'), ctl = grid.querySelector('.controls'), side = grid.querySelector('.side'), pc = grid.querySelector('.pitchcol'), ab = grid.querySelector('.atball');
  grid.querySelectorAll('.dock').forEach(d=>d.remove());
  document.documentElement.classList.toggle('desk', m.mode==='desk');
  if(m.mode==='flow'){
    ['save','squad','shape','ins'].forEach(k=>ctl.appendChild(DOCK.panels[k]));
    ['player','read'].forEach(k=>side.appendChild(DOCK.panels[k]));
    pc.appendChild(ab);
    Object.values(DOCK.panels).forEach(p=>{ p.hidden = false; });
    grid.style.removeProperty('grid-template-columns');
    return;
  }
  DESKS[m.desk].forEach(c=>{
    if(c==='pitch'){ grid.insertBefore(pc, side); return; }
    const d = document.createElement('section'); d.className = 'dock'; d.setAttribute('aria-label', c.map(k=>PANEL_T[k]).join(', '));
    if(c.length>1){
      const tb = document.createElement('div'); tb.className = 'seg dock-tabs'; tb.setAttribute('role','tablist');
      c.forEach(k=>{ const b = document.createElement('button'); b.setAttribute('role','tab'); b.dataset.p = k; b.textContent = PANEL_T[k]; b.addEventListener('click', ()=>dockShow(k)); tb.appendChild(b); });
      d.appendChild(tb);
    }
    const body = document.createElement('div'); body.className = 'dock-body';
    c.forEach(k=>body.appendChild(DOCK.panels[k]));
    d.appendChild(body); grid.insertBefore(d, side);
  });
  DOCK.panels.read.appendChild(ab);
  dockCols(); dockSync(); dockFit();
}
/* the panel columns share out what the pitch doesn't need, up to 430px each */
function dockCols(){
  const d = DESKS[DOCK.desk], n = d.length - 1, need = Math.max(300, (window.innerHeight - 260) * 680 / 1050) + 24;
  const dw = Math.max(330, Math.min(430, Math.floor((window.innerWidth - 32 - (n+1)*14 - need) / n)));
  $('#tacticsView').style.gridTemplateColumns = d.map(c=>c==='pitch' ? 'minmax(0, 1fr)' : dw + 'px').join(' ');
}
/* which panel each column shows: the one used most recently */
function dockSync(){
  if(DOCK.mode!=='desk') return;
  document.querySelectorAll('#tacticsView .dock').forEach(d=>{
    const ks = [...d.querySelectorAll('.dock-body > .panel')].map(p=>p.dataset.p);
    const on = ks.reduce((a,k)=>(DOCK.used[k]||0) > (DOCK.used[a]||0) ? k : a, ks[0]);
    ks.forEach(k=>{ DOCK.panels[k].hidden = k!==on; });
    d.querySelectorAll('.dock-tabs button').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.p===on)));
  });
}
function dockShow(k){
  DOCK.used[k] = Date.now();
  try{ localStorage.setItem(DOCK_KEY, JSON.stringify(DOCK.used)); }catch(e){}
  const p = DOCK.panels[k];
  if(DOCK.mode==='desk' && p && p.hidden){ dockSync(); const body = p.parentElement; if(body) body.scrollTop = 0; }
  else dockSync();
}
/* the pitch takes whatever height the column has left after its tabs, stage buttons, note and key */
function dockFit(){
  const grid = $('#tacticsView');
  if(DOCK.mode!=='desk' || grid.hidden){ grid.style.removeProperty('--fw'); return; }
  const top = document.querySelector('.top');
  grid.style.setProperty('--toph', Math.ceil(top.getBoundingClientRect().height) + 'px');
  const pc = grid.querySelector('.pitchcol'), fr = pc.querySelector('.frame');
  for(let k=0;k<3;k++){
    const t = pc.getBoundingClientRect().top - pc.scrollTop, used = Math.max(...[...pc.children].map(c=>c.getBoundingClientRect().bottom)) - t;
    /* keep the stage buttons' room when a view has none (Combined), so the pitch stays one size across views */
    const st = pc.querySelector('#stageA'), spare = pc.clientHeight - used - (st && !st.offsetHeight ? 53 : 0);
    if(Math.abs(spare) < 2) break;
    grid.style.setProperty('--fw', Math.max(160, Math.floor((fr.offsetHeight + spare) * 680 / 1050)) + 'px');
  }
}
let dockRaf = 0;
const dockLater = () => { cancelAnimationFrame(dockRaf); dockRaf = requestAnimationFrame(()=>dockLayout()); };
window.addEventListener('resize', dockLater);
function wireDock(){
  dockLayout(true);
  if(window.ResizeObserver){ const ro = new ResizeObserver(dockLater); ['.top','#note','#legend'].forEach(q=>{ const e = $(q); if(e) ro.observe(e); }); }
}

/* ================= PLAYER PROFILE =================
   Any player's profile opens over the page from wherever his name is a link (Scouting, the Data hub, the Team tab,
   the player panel), by double-clicking him on the pitch, or from the right-click menu on the pitch or in the squad
   list (a click there already picks or places a player). It holds what the save has on
   him: attributes, personality, value, this season's numbers, performance against comparable players and his fit
   in every position of your tactic. */
const PROFILE = {last:null, pid:null, slot:null, phase:'ip', cmp:null, cmpOpen:false};
const pLink = (pid, name) => HB && HB.sc && HB.sc.has(pid) ? `<button class="lnk" data-open="${pid}">${esc(name)}</button>` : esc(name);
/* this season's numbers, all competitions; the detailed ones only where the save records them for him */
const SEASON_STATS = [
  ['Goals', p=>p.goals, 1], ['xG', p=>p.xg, 1, 2], ['Assists', p=>p.assists, 1], ['xA', p=>p.xa, 1, 2],
  ['Shots', p=>p.shots, 1], ['Shots on Target', p=>p.sot, 1], ['Key Passes', p=>p.kp, 1, 0, 1], ['Progressive Passes', p=>p.prog, 1, 0, 1],
  ['Passes Completed', p=>p.passC, 1], ['Pass Completion Ratio', p=>p.passA ? p.passC/p.passA : null, 0, 'pct'],
  ['Dribbles Made', p=>p.drb, 1], ['Tackles Won', p=>p.tklW, 1], ['Key Tackles', p=>p.ktk, 1, 0, 1], ['Interceptions', p=>p.int, 1, 0, 1],
  ['Headers Won', p=>p.hdrW, 1, 0, 1], ['Key Headers', p=>p.khd, 1, 0, 1], ['Blocks', p=>p.blk, 1, 0, 1], ['Clearances', p=>p.clr, 1, 0, 1],
  ['Fouls Made', p=>p.fouls, 1], ['Yellow Cards', p=>p.yel, 0], ['Player of the Match', p=>p.pom, 0],
];
function seasonStatsHTML(p){
  if(!p.mins) return '<p class="small">No minutes this season.</p>';
  const rows = SEASON_STATS.filter(r=>!r[4] || p.x2).map(([name, fn, per, dp])=>{ const v = fn(p); return v===null ? null : {name, v, per, dp}; }).filter(Boolean);
  return tableHTML([{h:'', txt:true, f:r=>esc(r.name)},
    {h:'Total', f:r=>r.dp==='pct' ? (r.v*100).toFixed(1)+'%' : r.dp ? r.v.toFixed(r.dp) : r.v.toLocaleString('en-GB')},
    {h:'Per 90', f:r=>r.per ? (r.v*90/p.mins).toFixed(2) : ''}], rows);
}
function openProfile(pid){
  if(!HB || !HB.sc || !HB.sc.has(pid)) return;
  const keep = $('#pModal') ? PROFILE.last : document.activeElement;
  if(PROFILE.pid!==pid){ PROFILE.pid = pid; PROFILE.slot = null; PROFILE.phase = 'ip'; PROFILE.cmp = null; PROFILE.cmpOpen = false; }
  closeProfile(true);
  const wrap = document.createElement('div'); wrap.className = 'pmodal'; wrap.id = 'pModal';
  wrap.innerHTML = `<div class="pmodal-box" role="dialog" aria-modal="true" aria-label="${esc(HB.pl.get(pid).name)}">${PROFILE.cmp && HB.sc.has(PROFILE.cmp) ? compareProfileHTML(pid, PROFILE.cmp) : profileHTML(pid)}</div>`;
  document.body.appendChild(wrap); PROFILE.last = keep;
  wrap.addEventListener('click', e=>{ if(e.target===wrap) closeProfile(); });
  const c = $('#pcClose'); c.addEventListener('click', ()=>closeProfile()); c.focus();
  /* picking a slot or a phase redraws the profile in place */
  const redo = () => { const sc = wrap.scrollTop; openProfile(pid); const w = $('#pModal'); if(w) w.scrollTop = sc; };
  wrap.querySelectorAll('[data-pfslot]').forEach(b=>b.addEventListener('click', ()=>{ PROFILE.slot = +b.dataset.pfslot; redo(); }));
  wrap.querySelectorAll('[data-pfph]').forEach(b=>b.addEventListener('click', ()=>{ PROFILE.phase = b.dataset.pfph; redo(); }));
  const on = (id, fn) => { const el = $('#'+id); if(el) el.addEventListener('click', fn); };
  on('pfSl', ()=>{ slToggle(pid); redo(); if(S.tab==='scout') renderTab(); });
  on('pfCmp', ()=>{ PROFILE.cmpOpen = !PROFILE.cmpOpen; redo(); const i = $('#pfCmpIn'); if(i) i.focus(); });
  on('pfBack', ()=>{ PROFILE.cmp = null; redo(); });
  on('pfSim', ()=>findSimilar(pid));
  const dv = $('#dvProf'); if(dv) dv.addEventListener('change', ()=>{ DEV.since = dv.value; redo(); });
  const ci = $('#pfCmpIn');
  if(ci) ci.addEventListener('input', ()=>{ const list = $('#pfCmpList');
    list.innerHTML = cmpSearch(ci.value).filter(p=>p.pid!==pid).map(p=>{ const s = HB.sc.get(p.pid);
      return `<li><button data-pfcmp="${p.pid}"><b>${esc(p.name)}</b> <small>${esc(clubShort(p.club))} · ${esc(naturalPos(s))} · ${ageOf(s) ?? '–'}</small></button></li>`; }).join('');
    list.querySelectorAll('[data-pfcmp]').forEach(b=>b.addEventListener('click', ()=>{ PROFILE.cmp = +b.dataset.pfcmp; PROFILE.cmpOpen = false; redo(); })); });
  document.documentElement.classList.add('modal-open');
}
function closeProfile(swap){
  const m = $('#pModal'); if(!m) return;
  m.remove(); document.documentElement.classList.remove('modal-open');
  if(!swap && PROFILE.last && PROFILE.last.isConnected && PROFILE.last.focus) PROFILE.last.focus();
}
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && $('#pModal')){ e.stopPropagation(); closeProfile(); } }, true);
document.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('[data-open]'); if(b){ e.preventDefault(); openProfile(+b.dataset.open); } });
document.addEventListener('dblclick', e=>{
  const t = e.target.closest && e.target.closest('.pl[data-i]'); if(!t) return;
  const pid = savePid((S.players[+t.dataset.i] || {}).pid);
  if(pid) openProfile(pid);
});

/* ---- the profile itself, laid out loosely like the game's ----
   Attribute colours follow your game's: read off your screenshots (1-7, 8-9, 10-11, 12-13, 14-15, 16-20), as the game keeps its colour settings
   where this page can't reach. 20 is outlined, as in the game. Rows the picked role relies on are tinted: the role's
   key attributes (blue) and its other attributes (green), from this board's role weights. */
const ATT_COLOURS = [[20,'#ffff00'],[16,'#ffff00'],[14,'#00b6b6'],[12,'#83e1e1'],[10,'#dadada'],[8,'#d9aeae'],[1,'#cc5c5c']];
const attColour = v => (ATT_COLOURS.find(([t])=>v>=t) || ATT_COLOURS[ATT_COLOURS.length-1])[1];
/* position ratings on a small pitch, attacking to the right; colour by how well he knows the position */
const PF_PITCH = {goa:[6,50], dls:[22,14], dce:[22,50], drs:[22,86], wbl:[38,10], dmc:[38,50], wbr:[38,90], mls:[55,12], mce:[55,50], mrs:[55,88], aml:[73,12], amc:[73,50], amr:[73,88], ace:[90,50]};
const posColour = v => v>=18 ? '#46c35a' : v>=15 ? '#a5d63f' : v>=12 ? '#f2c230' : v>=9 ? '#f08c2c' : v>=5 ? '#e0553a' : null;
const PF_GROUPS = [['Technical', ['cr','dr','fn','ft','hd','ls','mr','ps','tk','tc'], ['cs','fk','lt','pn']],
  ['Mental', ['ag','an','br','cp','cc','dc','de','fl','ld','mv','pt','tm','vs','wr']],
  ['Physical', ['ac','al','bl','jm','nf','pc','sm','st']]];
const PF_GK = ['Goalkeeping', ['ae','ca','cm','ec','hn','kc','oo','rf','ro','tp','th']];
function profileHTML(pid){
  const s = HB.sc.get(pid), p = HB.pl.get(pid); if(!s || !p) return '';
  const hide = hideHidden(), age = ageOf(s), v = k => s.att.charCodeAt(ATT_KEYS.indexOf(k))-96;
  const posv = k => s.pos.charCodeAt(POS_KEYS.indexOf(k))-96, gk = posv('goa') >= 15;
  const born = s.dy ? new Date(s.dy, 0, s.dd).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}) : '';
  const onXI = S.players.findIndex(q=>savePid(q.pid)===pid);
  const slots = S.players.map((_,i)=>({i, r:slotScore(s, i)})).sort((a,b)=>b.r.both-a.r.both);
  const at = PROFILE.slot!==null && PROFILE.slot!==undefined && PROFILE.pid===pid ? PROFILE.slot : onXI>=0 ? onXI : slots[0].i;
  const phase = PROFILE.pid===pid ? PROFILE.phase : 'ip';
  const sp = S.players[at], role = phase==='ip' ? sp.ip : sp.oop, roleName = (phase==='ip' ? IP : OOP)[role].name;
  const [key, sec] = FIT_SPLIT[role] || [[],[]];
  const cc = clubColours(clubLong(p.club)) || clubColours(clubShort(p.club));
  const lg = HBleague(p.club), d = perfScore(p, at, true);
  const where = s.onLoan ? 'On loan' : s.youth ? 'In a youth or reserve squad' : '';
  const dvb = devBase(pid);
  const row = k => { const x = v(k), tint = key.includes(k) ? ' key' : sec.includes(k) ? ' pref' : '';
    return `<div class="pf-a${tint}"><span>${esc(ATT_NAME[k])}</span>${devMark(dvb, k)}<b class="${x>=20 ? 'elite' : ''}" style="color:${attColour(x)}">${x}</b></div>`; };
  const group = ([g, ks, set]) => `<div class="pf-g"><div class="pf-gh">${g}</div>${ks.map(row).join('')}${set ? `<div class="pf-gh sm">Set Pieces</div>${set.map(row).join('')}` : ''}</div>`;
  const groups = gk ? [PF_GK, PF_GROUPS[1], PF_GROUPS[2]] : PF_GROUPS;
  const pitch = `<svg class="pf-pitch" viewBox="0 0 100 64" role="img" aria-label="Position ratings">
    <rect x="1" y="1" width="98" height="62" rx="2" class="pl-line"/><line x1="50" y1="1" x2="50" y2="63" class="pl-line"/><circle cx="50" cy="32" r="8" class="pl-line"/>
    <rect x="1" y="17" width="12" height="30" class="pl-line"/><rect x="87" y="17" width="12" height="30" class="pl-line"/>
    ${Object.entries(PF_PITCH).map(([k,[x,y]])=>{ const r = posv(k), c = posColour(r), yy = y*0.64;
      return `<g><title>${esc(POS_SHOW.find(q=>q[0]===k)[1])}: ${r} of 20</title>${c ? `<circle cx="${x}" cy="${yy}" r="${r>=18 ? 3.4 : 2.8}" fill="${c}"${r>=20 ? ' stroke="#fff" stroke-width=".8"' : ''}/>` : `<circle cx="${x}" cy="${yy}" r="1.6" class="pl-off"/>`}</g>`; }).join('')}</svg>`;
  const kpi = (l, val, sub, cls) => `<div class="pf-k"><span>${l}</span><b${cls ? ` class="${cls}"` : ''}>${val}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const pers = persLabel(s);
  return `<section class="pf" style="${cc ? `--pf-c1:${cc[0]};--pf-c2:${cc[1]}` : ''}">
    <header class="pf-head">
      <div class="pf-id"><span class="pf-club">${esc(clubShort(p.club))}${lg!==undefined ? ` · ${esc(compShort(lg))}` : ''}${where ? ` · ${where}` : ''}</span>
        <h2>${esc(p.name)}</h2>
        <span class="pf-pos">${esc(naturalPos(s))} · ${age ?? '–'} years${born ? ` (${esc(born)})` : ''} · ${s.ht ? s.ht+' cm' : '–'}</span></div>
      <div class="pf-ks">
        ${kpi('Value', fmtValue(s), s.wage ? fmtMoney(s.wage)+' p/w' : 'wage not found')}
        ${kpi('Personality', esc(pers || '–'), 'from the hidden attributes', persClass(pers))}
        ${kpi('Av Rat', p.avg===null ? '–' : p.avg.toFixed(2), `${p.apps}${p.subs ? ` (${p.subs})` : ''} apps · ${p.goals} gls · ${p.assists} ast`)}
        ${kpi('Performance', d.score===null ? '–' : Math.round(d.score), `as ${esc(slotLabel(at))}, of 100`, d.score===null ? '' : perfBand(d.score))}
        ${hide ? '' : kpi('Ability', `${s.ca} / ${s.pa}`, 'current / potential')}
      </div>
      <div class="pf-acts"><button class="btn" id="pfSl" aria-pressed="${slHas(pid)}">${slHas(pid) ? '★ Shortlisted' : '☆ Shortlist'}</button>
        <button class="btn" id="pfCmp" aria-expanded="${!!PROFILE.cmpOpen}">Compare</button><button class="btn" id="pfSim">Find similar</button><button class="btn" id="pcClose">Close</button></div>
    </header>
    ${PROFILE.cmpOpen ? `<div class="pf-find"><label class="field"><span>Compare ${esc(p.name)} with</span><input type="search" id="pfCmpIn" placeholder="Start typing a name" autocomplete="off"></label><ul class="pf-sugg" id="pfCmpList"></ul></div>` : ''}
    <div class="pf-body">
      <aside class="pf-left">
        <div class="pf-h">Positions</div>${pitch}
        <div class="pf-h">Role in your tactic</div>
        <div class="seg sm pf-ph"><button data-pfph="ip" aria-selected="${phase==='ip'}">In Possession</button><button data-pfph="oop" aria-selected="${phase==='oop'}">Out of Possession</button></div>
        <ul class="pf-roles">${slots.slice(0,6).map(({i, r})=>{ const e = phase==='ip' ? r.ip.eff : r.oop.eff, rl = phase==='ip' ? IP[S.players[i].ip] : OOP[S.players[i].oop];
          return `<li><button data-pfslot="${i}" aria-pressed="${i===at}"><span class="pf-bar"><i style="width:${Math.round(Math.min(20,e)/20*100)}%"></i></span><b>${esc(lab(phase==='ip' ? S.players[i].ip_at : S.players[i].oop_at))}</b><span class="pf-rn">${esc(rl.name)}${i===onXI ? ' <span class="xi">XI</span>' : ''}</span><em>${f1(e)}</em></button></li>`; }).join('')}</ul>
        ${(()=>{ const r = slotScore(s, at), x = phase==='ip' ? r.ip : r.oop; return `<div class="pf-fit"><span>Role fit <b>${f1(x.role)}</b></span><span>Position fit <b>${x.pos===null ? '–' : f1(x.pos)}</b></span><span>Position rating <b>${x.fam}</b></span></div>`; })()}
        <p class="small">Effectiveness in each slot of your tactic: role fit and position fit counted equally, scaled by how well he knows the position. Position fit uses the game's own weighting of attributes for the position, learned from your save. Pick a slot to tint the attributes its role relies on.</p>
      </aside>
      <div class="pf-mid">
        <div class="pf-attrs">${groups.map(group).join('')}</div>
        ${dvb ? `<div class="pf-dev">${devSinceSelect('dvProf')}<span>${hide ? '' : `CA ${dvb.then[0]} → ${dvb.now[0]} <b class="${dvb.now[0]>dvb.then[0] ? 'hi' : dvb.now[0]<dvb.then[0] ? 'lo' : ''}">${signed(dvb.now[0]-dvb.then[0], 0)}</b> · `}▲▼ whole points, ↗↘ movement too small to show on the 1–20 scale yet</span></div>` : ''}
        <div class="pf-legend"><span><i class="key"></i>Key for ${esc(roleName)}</span><span><i class="pref"></i>Also used</span><span>Feet: L ${v('lf')} · R ${v('ri')} of 20</span></div>
        ${s.pers && !hide ? `<div class="pf-h">Personality (hidden)</div><div class="pf-pers">${PERS_KEYS.map(k=>{ const x = persOf(s)[k]; return `<div class="pf-a"><span>${PERS_NAME[k]}</span><b style="color:${attColour(k==='controversy' ? 21-x : x)}">${x}</b></div>`; }).join('')}</div>` : ''}
      </div>
      <div class="pf-right">
        <div class="pf-h">This season · all competitions</div>${seasonStatsHTML(p)}
        <div class="pf-h">Performance · as ${esc(slotLabel(at))}${at===onXI ? ', his place in your XI' : ''}</div>${perfTable(p, at)}
      </div>
    </div>
  </section>`;
}

/* ================= NEXT MATCH, PROJECTED TABLE, COMPARE, SHORTLIST, UPGRADES =================
   All of these run on what's already read from the save. The match model is the tactic report's: goals for each side
   ~ Poisson(exp(a + c × strength gap + h × home)), fitted to every result in the save. */

/* expected goals for a fixture, or null if either side's strength isn't known */
function fxLambdas(home, away){
  const m = fitGoalModel(), a = HB.ts.get(home), b = HB.ts.get(away);
  if(!m || !a || !b || a[0]<=0 || b[0]<=0) return null;
  const d = a[0] - b[0];
  return [Math.exp(m.a + m.c*d + m.h), Math.exp(m.a - m.c*d)];
}
function poissonOutcome(lh, la){
  const P = (l, k) => { let v = Math.exp(-l); for(let i=1;i<=k;i++) v *= l/i; return v; };
  let w = 0, d = 0, l = 0, best = [0,0,0];
  for(let x=0;x<=10;x++){ const px = P(lh, x); for(let y=0;y<=10;y++){ const p = px*P(la, y); if(x>y) w += p; else if(x===y) d += p; else l += p; if(p>best[2]) best = [x, y, p]; } }
  return {w, d, l, likely:best};
}
/* a seeded random source, so the projection doesn't change each time the tab is drawn */
function rng(seed){ let a = seed>>>0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1 | a); t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t; return ((t ^ t>>>14)>>>0) / 4294967296; }; }
function poissonDraw(l, r){ const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while(p > L); return k-1; }

/* ---- 1. next match ---- */
function nextMatchHTML(){
  const club = HB.club;
  const f = HB.fx.find(x=>!x.played && (x.home===club || x.away===club) && !isFriendly(x.comp));
  if(!f) return '';
  const home = f.home===club, opp = home ? f.away : f.home, L = fxLambdas(f.home, f.away);
  const hide = hideHidden(), oppLg = HB.leagueOf.get(opp);
  const tab = oppLg!==undefined ? leagueTable(oppLg) : [], orow = tab.find(r=>r.club===opp), opos = tab.indexOf(orow)+1;
  const oppPlayed = HB.fx.filter(x=>x.played && (x.home===opp || x.away===opp) && !isFriendly(x.comp));
  const oform = oppPlayed.slice(-5).map(x=>resultFor(x, opp).r);
  const squad = [...HB.pl.values()].filter(p=>p.club===opp && p.mins>0).sort((a,b)=>b.mins-a.mins);
  const xi = squad.slice(0, 11), scorers = squad.filter(p=>p.goals>0).sort((a,b)=>b.goals-a.goals).slice(0, 3);
  let probs = '';
  if(L){
    const lf = home ? L[0] : L[1], la = home ? L[1] : L[0], o = poissonOutcome(L[0], L[1]);
    const w = home ? o.w : o.l, l = home ? o.l : o.w, sc = home ? o.likely : [o.likely[1], o.likely[0]];
    const ms = HB.ts.get(club)[0], os = HB.ts.get(opp)[0];
    probs = `<div class="nm-bar" role="img" aria-label="Win ${Math.round(w*100)}%, draw ${Math.round(o.d*100)}%, lose ${Math.round(l*100)}%">
        <i class="w" style="width:${w*100}%"><b>Win ${Math.round(w*100)}%</b></i><i class="d" style="width:${o.d*100}%"><b>Draw ${Math.round(o.d*100)}%</b></i><i class="l" style="width:${l*100}%"><b>Lose ${Math.round(l*100)}%</b></i></div>
      <dl class="kpis">
        <div><dt>Expected goals</dt><dd>${lf.toFixed(2)}–${la.toFixed(2)}<small>you–them</small></dd></div>
        <div><dt>Most likely score</dt><dd>${sc[0]}–${sc[1]}<small>${Math.round(o.likely[2]*100)}% on its own</small></dd></div>
        <div><dt>Their squad</dt><dd>${os>ms+3 ? 'Stronger' : os<ms-3 ? 'Weaker' : 'Level'}<small>${hide ? 'than yours, top 16 by ability' : `${Math.round(os)} CA against your ${Math.round(ms)}, top 16`}</small></dd></div>
        ${orow ? `<div><dt>Their league</dt><dd>${ordinal(opos)}<small>${esc(compShort(oppLg))} · ${orow.pts} pts</small></dd></div>` : ''}
        ${oform.length ? `<div><dt>Their form</dt><dd>${formChips(oform)}<small>last 5, all competitions</small></dd></div>` : ''}
      </dl>`;
  } else probs = '<p class="small">One side\'s squad strength isn\'t known, so there are no odds for this one.</p>';
  return `<section class="card span12 nextm">
    <div class="sec-h"><span class="lbl">Next match</span><span class="sub">${esc(fmtDate(f))} · ${esc(compShort(f.comp))} · ${home ? 'home' : 'away'}</span></div>
    <h3 class="nm-t">${home ? `${esc(clubShort(club))} v <b>${esc(clubShort(opp))}</b>` : `<b>${esc(clubShort(opp))}</b> v ${esc(clubShort(club))}`}</h3>
    ${probs}
    ${xi.length ? `<div class="nm-xi"><div class="sub-h">Their most-used players this season</div><p>${xi.map(p=>{ const s = HB.sc.get(p.pid); return `${pLink(p.pid, p.name)} <small class="muted">${s ? esc(naturalPos(s)) : ''}</small>`; }).join(' · ')}</p>
      ${scorers.length ? `<p class="small">Goals: ${scorers.map(p=>`${esc(p.name)} ${p.goals}`).join(', ')}.</p>` : ''}</div>` : ''}
    <p class="small">From the same model as the tactic report: squad strength and home advantage only. It knows nothing of injuries, rotation or either side's tactic.</p></section>`;
}

/* ---- 2. projected league table ---- */
function projectLeague(comp){
  const key = 'proj'+comp; if(HB['_'+key]) return HB['_'+key];
  const now = leagueTable(comp), teams = now.map(r=>r.club), idx = new Map(teams.map((t,i)=>[t,i]));
  const left = HB.fx.filter(f=>f.comp===comp && !f.played && idx.has(f.home) && idx.has(f.away)).map(f=>({h:idx.get(f.home), a:idx.get(f.away), L:fxLambdas(f.home, f.away)}));
  if(left.some(x=>!x.L)) return HB['_'+key] = null;
  const N = 4000, n = teams.length, r = rng(comp*7919 + HB.season);
  const posCount = teams.map(()=>new Float64Array(n)), ptsSum = new Float64Array(n);
  const pts = new Float64Array(n), gd = new Float64Array(n), gf = new Float64Array(n);
  for(let s=0;s<N;s++){
    now.forEach((row,i)=>{ pts[i] = row.pts; gd[i] = row.gf-row.ga; gf[i] = row.gf; });
    for(const x of left){ const g1 = poissonDraw(x.L[0], r), g2 = poissonDraw(x.L[1], r);
      gf[x.h] += g1; gf[x.a] += g2; gd[x.h] += g1-g2; gd[x.a] += g2-g1;
      if(g1>g2) pts[x.h] += 3; else if(g1<g2) pts[x.a] += 3; else { pts[x.h]++; pts[x.a]++; } }
    const order = teams.map((_,i)=>i).sort((a,b)=>pts[b]-pts[a] || gd[b]-gd[a] || gf[b]-gf[a] || r()-.5);
    order.forEach((t,p)=>{ posCount[t][p]++; }); for(let i=0;i<n;i++) ptsSum[i] += pts[i];
  }
  const rows = now.map((row,i)=>{ const c = posCount[i], q = k => { let acc = 0; for(let p=0;p<n;p++){ acc += c[p]; if(acc >= k*N) return p+1; } return n; };
    const mean = c.reduce((a,v,p)=>a+v*(p+1), 0)/N;
    return {club:row.club, now:i+1, pts:row.pts, p:row.p, xpts:ptsSum[i]/N, mean, lo:q(.1), hi:q(.9), dist:[...c].map(v=>v/N)}; }).sort((a,b)=>a.mean-b.mean);
  rows.forEach((r,k)=>{ r.rank = k+1; });
  return HB['_'+key] = {rows, left:left.length, n, N};
}
function projectionHTML(comp){
  if(comp===undefined) return '';
  const P = projectLeague(comp); if(!P || !P.left) return '';
  const n = P.n, club = HB.club, pct = v => v<.005 ? '–' : v>.995 ? '>99%' : `${Math.round(v*100)}%`;
  const heat = d => `<span class="heat">${d.map((v,p)=>`<i style="opacity:${v<.005 ? 0 : (.15 + .85*Math.min(1, v*3)).toFixed(2)}" title="${ordinal(p+1)}: ${pct(v)}"></i>`).join('')}</span>`;
  return `<section class="card span12">
    <div class="sec-h"><span class="lbl">Projected final table</span><span class="sub">${esc(compShort(comp))} · ${P.left} league matches left, played ${P.N.toLocaleString('en-GB')} times</span></div>
    ${tableHTML([
      {h:'', f:r=>r.rank},
      {h:'Club', txt:true, f:r=>r.club===club ? `<b>${esc(clubShort(r.club))}</b>` : esc(clubShort(r.club))},
      {h:'Now', f:r=>`${ordinal(r.now)} <small class="muted">${r.pts} pts</small>`},
      {h:'Points', f:r=>Math.round(r.xpts)},
      {h:'Likely finish', txt:true, f:r=>r.lo===r.hi ? ordinal(r.lo) : `${ordinal(r.lo)}–${ordinal(r.hi)}`},
      {h:'1st', f:r=>pct(r.dist[0])},
      {h:'Top 4', f:r=>pct(r.dist.slice(0,4).reduce((a,v)=>a+v,0))},
      {h:'Bottom 3', f:r=>pct(r.dist.slice(n-3).reduce((a,v)=>a+v,0))},
      {h:'Every position', txt:true, f:r=>heat(r.dist)},
    ], P.rows)}
    <p class="small">The rest of the league season played out by the match model, from today's table. "Likely finish" covers 8 in 10 of the runs. It doesn't know this league's rules, so splits, play-offs and points deductions aren't in it, and "top 4" and "bottom 3" are just those places, not necessarily Europe or relegation.</p></section>`;
}

/* ---- 3. compare two players, from a profile ---- */
function cmpSearch(q){
  q = q.trim().toLowerCase(); if(q.length<2) return [];
  const out = [];
  for(const p of HB.pl.values()){ if(!HB.sc.has(p.pid) || !p.name.toLowerCase().includes(q)) continue; out.push(p); if(out.length>400) break; }
  return out.sort((a,b)=>(b.club===HB.club)-(a.club===HB.club) || b.mins-a.mins).slice(0, 10);
}
function compareProfileHTML(a, b){
  const sa = HB.sc.get(a), sb = HB.sc.get(b), pa = HB.pl.get(a), pb = HB.pl.get(b);
  const at = PROFILE.slot ?? (S.players.findIndex(q=>savePid(q.pid)===a) >= 0 ? S.players.findIndex(q=>savePid(q.pid)===a) : bestSlot(sa).i);
  const phase = PROFILE.phase, sp = S.players[at], role = phase==='ip' ? sp.ip : sp.oop, [key, sec] = FIT_SPLIT[role] || [[],[]];
  const v = (s,k) => s.att.charCodeAt(ATT_KEYS.indexOf(k))-96;
  const gk = sa.pos.charCodeAt(POS_KEYS.indexOf('goa'))-96 >= 15 && sb.pos.charCodeAt(POS_KEYS.indexOf('goa'))-96 >= 15;
  const groups = gk ? [PF_GK, PF_GROUPS[1], PF_GROUPS[2]] : PF_GROUPS;
  const cell = (x, y) => `<b class="${x>=20 ? 'elite' : ''}${x>y ? ' up' : ''}" style="color:${attColour(x)}">${x}</b>`;
  const row = k => { const x = v(sa,k), y = v(sb,k), tint = key.includes(k) ? ' key' : sec.includes(k) ? ' pref' : '';
    return `<div class="pf-a pf-c${tint}">${cell(x,y)}<span>${esc(ATT_NAME[k])}</span>${cell(y,x)}</div>`; };
  const group = ([g, ks, set]) => `<div class="pf-g"><div class="pf-gh">${g}</div>${ks.map(row).join('')}${set ? `<div class="pf-gh sm">Set Pieces</div>${set.map(row).join('')}` : ''}</div>`;
  const ea = slotScore(sa, at), eb = slotScore(sb, at), da = perfScore(pa, at, true), db = perfScore(pb, at, true);
  const head = (p, s, e, d) => `<div class="pf-cmph"><h2>${pLink(p.pid, p.name)}</h2><span class="pf-pos">${esc(clubShort(p.club))} · ${esc(naturalPos(s))} · ${ageOf(s) ?? '–'} years · ${fmtValue(s)}</span>
    <span class="pf-pos">Effectiveness <b>${f1(phase==='ip' ? e.ip.eff : e.oop.eff)}</b> · Performance <b>${d.score===null ? '–' : Math.round(d.score)}</b>${hideHidden() ? '' : ` · CA ${s.ca} / PA ${s.pa}`}</span></div>`;
  const stat = SEASON_STATS.filter(r=>r[2] && (!r[4] || (pa.x2 && pb.x2)));
  const p90 = (p, fn) => p.mins ? fn(p)*90/p.mins : null;
  return `<section class="pf pf-cmp" style="--pf-c1:#3d4b58">
    <header class="pf-head">
      ${head(pa, sa, ea, da)}<span class="pf-vs">v</span>${head(pb, sb, eb, db)}
      <div class="pf-acts"><button class="btn" id="pfBack">Back to ${esc(pa.name.split(' ').slice(-1)[0])}</button><button class="btn" id="pcClose">Close</button></div>
    </header>
    <div class="pf-cbody">
      <p class="small pf-cnote">As ${esc(slotLabel(at))} (${esc((phase==='ip' ? IP : OOP)[role].name)}) in your tactic: tinted rows are the ones that role relies on. The higher number on each line is marked.</p>
      <div class="pf-attrs">${groups.map(group).join('')}</div>
      <div class="pf-h">Per 90 this season</div>
      <div class="pf-attrs one">${stat.map(([name, fn, , dp])=>{ const x = p90(pa, fn), y = p90(pb, fn), f = z => z===null ? '–' : z.toFixed(2);
        return `<div class="pf-a pf-c"><b class="${x!==null && y!==null && x>y ? 'up' : ''}">${f(x)}</b><span>${esc(name)}</span><b class="${x!==null && y!==null && y>x ? 'up' : ''}">${f(y)}</b></div>`; }).join('')}</div>
    </div></section>`;
}

/* ---- 4. shortlist, kept per save on your board (and in this browser) ---- */
const SL = {key:'', pids:[]};
const SL_LOCAL = 'half-space-shortlist-v1';
const slKey = () => S.save ? 'sl_' + saveKey(S.save.file).slice(2) : '';
function slLoadLocal(){ const k = slKey(); SL.key = k; try{ const m = JSON.parse(localStorage.getItem(SL_LOCAL)) || {}; SL.pids = Array.isArray(m[k]) ? m[k].filter(Number.isFinite) : []; }catch(e){ SL.pids = []; } }
async function slLoad(){
  slLoadLocal();
  if(!CLOUD.db || !SL.key) return;
  try{ const d = (await CLOUD.db.doc('board/'+SL.key).get()).data(); if(d && Array.isArray(d.pids)){ SL.pids = d.pids.filter(Number.isFinite); slSaveLocal(); if(S.tab==='scout') renderTab(); } }catch(e){}
}
function slSaveLocal(){ try{ const m = JSON.parse(localStorage.getItem(SL_LOCAL)) || {}; m[SL.key] = SL.pids; localStorage.setItem(SL_LOCAL, JSON.stringify(m)); }catch(e){} }
function slToggle(pid){
  if(SL.key!==slKey()) slLoadLocal();
  const i = SL.pids.indexOf(pid); if(i>=0) SL.pids.splice(i, 1); else SL.pids.unshift(pid);
  slSaveLocal();
  if(CLOUD.db && SL.key) CLOUD.db.doc('board/'+SL.key).set({pids:SL.pids, at:Date.now()}).catch(()=>toast('Couldn\'t update the shortlist on your board just now'));
  toast(i>=0 ? 'Taken off your shortlist' : 'Added to your shortlist');
}
const slHas = pid => { if(SL.key!==slKey()) slLoadLocal(); return SL.pids.includes(pid); };
function shortlistHTML(){
  if(SL.key!==slKey()) slLoadLocal();
  const rows = SL.pids.map(pid=>{ const s = HB.sc.get(pid), p = HB.pl.get(pid); if(!s || !p) return null; const b = bestSlot(s); return {pid, s, p, b, d:perfScore(p, b.i, true)}; }).filter(Boolean);
  if(!rows.length) return `<section class="card span12"><div class="sec-h"><span class="lbl">Shortlist</span></div><p class="small">Open a player's profile and press "Shortlist" to keep him here. The list is kept for this save, on your board, so your phone has it too.</p></section>`;
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Shortlist</span><span class="sub">${rows.length} player${rows.length===1 ? '' : 's'} · kept for this save</span></div>
    ${tableHTML([{h:'Player', txt:true, f:r=>pLink(r.pid, r.p.name)}, {h:'Age', f:r=>ageOf(r.s) ?? '–'}, {h:'Club', txt:true, f:r=>esc(clubShort(r.p.club))},
      {h:'Positions', txt:true, f:r=>esc(naturalPos(r.s))}, {h:'Best fit', txt:true, f:r=>`${esc(slotLabel(r.b.i))} <b>${f1(r.b.both)}</b>`},
      {h:'Performance', f:r=>r.d.score===null ? '–' : `<b class="${perfBand(r.d.score)}">${Math.round(r.d.score)}</b>`},
      {h:'Value', f:r=>fmtValue(r.s)}, {h:'Wage p/w', f:r=>r.s.wage ? fmtMoney(r.s.wage) : '–'},
      {h:'', txt:true, f:r=>`<button class="btn sm" data-slrm="${r.pid}" aria-label="Take ${esc(r.p.name)} off the shortlist">Remove</button>`}], rows)}</section>`;
}
function wireShortlist(host){ host.querySelectorAll('[data-slrm]').forEach(b=>b.addEventListener('click', ()=>{ slToggle(+b.dataset.slrm); renderTab(); })); }

/* ---- 5. upgrades for each slot of your XI ---- */
const UPG = {maxVal:0, maxWage:0, maxAge:0, res:null, sig:''};
const UPG_VAL = [[0,'Any value'],[5e6,'Up to £5M'],[1e7,'£10M'],[2e7,'£20M'],[4e7,'£40M'],[8e7,'£80M']];
const UPG_WAGE = [[0,'Any wage'],[25e3,'Up to £25K p/w'],[5e4,'£50K'],[1e5,'£100K'],[2e5,'£200K']];
const UPG_AGE = [[0,'Any age'],[21,'21 or under'],[24,'24 or under'],[27,'27 or under'],[30,'30 or under']];
const upgSig = () => JSON.stringify([S.players.map(p=>[p.pid, p.ip, p.oop, p.ip_at, p.oop_at]), UPG.maxVal, UPG.maxWage, UPG.maxAge, SEX.v]);
function findUpgrades(){
  const club = HB.club, out = [];
  const pool = []; HB.sc.forEach((s, pid)=>{ const p = HB.pl.get(pid); if(!p || p.club===club || !sexOk(pid) || !valueOk(s)) return;
    if(UPG.maxVal && s.value > UPG.maxVal) return; if(UPG.maxWage && (!s.wage || s.wage > UPG.maxWage)) return;
    if(UPG.maxAge){ const a = ageOf(s); if(a===null || a > UPG.maxAge) return; } pool.push([pid, s, p]); });
  S.players.forEach((q, i)=>{
    const cur = savePid(q.pid), cs = cur && HB.sc.get(cur), base = cs ? slotScore(cs, i).both : 0;
    const best = [];
    pool.forEach(([pid, s, p])=>{ const e = slotScore(s, i).both; if(e < base + 1) return;
      if(best.length<3 || e>best[2].e){ best.push({pid, s, p, e}); best.sort((a,b)=>b.e-a.e); if(best.length>3) best.pop(); } });
    out.push({i, cur, base, best});
  });
  return out;
}
function upgradesHTML(){
  const opt = (list, cur) => list.map(([v,l])=>`<option value="${v}"${v===cur ? ' selected' : ''}>${l}</option>`).join('');
  const fresh = UPG.res && UPG.sig===upgSig();
  const body = !fresh ? `<p class="small">For each position in the XI on the board, the players outside your club who'd be at least a point more effective in that slot's roles than whoever is there now.</p><button class="btn" id="upGo">Find upgrades</button>`
    : tableHTML([
      {h:'Slot', txt:true, f:r=>`<b>${esc(slotLabel(r.i))}</b> <small class="muted">${esc(slotRoles(r.i))}</small>`},
      {h:'Now', txt:true, f:r=>r.cur && HB.pl.get(r.cur) ? `${pLink(r.cur, HB.pl.get(r.cur).name)} <b>${f1(r.base)}</b>` : '–'},
      ...[0,1,2].map(k=>({h:`Option ${k+1}`, txt:true, f:r=>{ const c = r.best[k]; if(!c) return k ? '' : '<span class="muted">No one clears the bar</span>';
        return `${pLink(c.pid, c.p.name)} <b>${f1(c.e)}</b> <small class="muted">${signed(c.e-r.base, 1)} · ${ageOf(c.s) ?? '–'} · ${esc(clubShort(c.p.club))} · ${fmtValue(c.s)}</small>`; }})),
    ], UPG.res);
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Upgrades for your XI</span><span class="sub">Effectiveness in each slot's roles</span></div>
    <div class="filters"><label class="field"><span>Value</span><select id="upVal">${opt(UPG_VAL, UPG.maxVal)}</select></label>
      <label class="field"><span>Wage</span><select id="upWage">${opt(UPG_WAGE, UPG.maxWage)}</select></label>
      <label class="field"><span>Age</span><select id="upAge">${opt(UPG_AGE, UPG.maxAge)}</select></label></div>
    ${body}
    ${fresh ? '<p class="small">Effectiveness is the board\'s role fit and position fit counted equally, scaled by how well each player knows the position, averaged over both phases. It says nothing about whether a club would sell; value and wage are the save\'s.</p>' : ''}</section>`;
}
function wireUpgrades(host){
  const go = () => { UPG.res = findUpgrades(); UPG.sig = upgSig(); renderTab(); };
  const b = $('#upGo'); if(b) b.addEventListener('click', ()=>{ b.disabled = true; b.textContent = 'Searching…'; setTimeout(go, 20); });
  [['upVal','maxVal'],['upWage','maxWage'],['upAge','maxAge']].forEach(([id,k])=>{ const el = $('#'+id); if(el) el.addEventListener('change', ()=>{ UPG[k] = +el.value; if(UPG.res){ UPG.res = findUpgrades(); UPG.sig = upgSig(); } renderTab(); }); });
}

/* ================= DEVELOPMENT =================
   The save doesn't hand over the game's attribute history in a form this page can read, so the board keeps its own:
   each time you read a save, it keeps a small snapshot of your players (CA, PA and the attributes at the game's 1-100
   precision) under the in-game date. Profiles and the Team tab then show what has changed since an earlier read.
   Snapshots are kept per club (board/dv_<club>_<date>, about 7 KB each) and in this browser; reading again on the
   same in-game date replaces that day's snapshot. */
const DEV = {snaps:[], since:'', club:null};
const DEV_LOCAL = 'half-space-dev-v1';
const devCareer = () => HB ? 'dv_' + HB.club : '';
const pad2 = n => String(n).padStart(2, '0');
const devToday = () => HB && HB.today ? `${HB.today.getFullYear()}-${pad2(HB.today.getMonth()+1)}-${pad2(HB.today.getDate())}` : '';
const devFmt = d => d ? new Date(+d.slice(0,4), +d.slice(5,7)-1, +d.slice(8,10)).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}) : '';
const devBytes = hex => { const b = new Uint8Array(hex.length/2); for(let i=0;i<b.length;i++) b[i] = parseInt(hex.substr(i*2, 2), 16); return b; };
function devLocalAll(){ try{ return JSON.parse(localStorage.getItem(DEV_LOCAL)) || {}; }catch(e){ return {}; } }
function devMerge(list){
  const by = new Map(DEV.snaps.map(s=>[s.d, s]));
  list.forEach(s=>{ if(!s || typeof s.d!=='string' || !s.p || typeof s.p!=='object') return; const o = by.get(s.d); if(!o || (s.t||0) > (o.t||0)) by.set(s.d, s); });
  DEV.snaps = [...by.values()].sort((a,b)=>a.d<b.d ? -1 : 1);
}
/* this browser's and the board's snapshots for the open save's club */
async function devLoad(){
  const k = devCareer(); if(!k) return;
  if(DEV.club!==HB.club){ DEV.club = HB.club; DEV.snaps = []; DEV.since = ''; }
  devMerge(devLocalAll()[k] || []);
  if(CLOUD.db){ try{ const snap = await CLOUD.db.collection('board').get();
    devMerge(snap.docs.filter(d=>d.id.startsWith(k+'_')).map(d=>d.data())); }catch(e){} }
  if(S.tab==='team') renderTab();
}
/* after a save is read: keep its snapshot */
async function devKeep(hub){
  if(!hub || !hub.dev || !Object.keys(hub.dev).length) return;
  const k = devCareer(), d = devToday(); if(!k || !d) return;
  if(DEV.club!==HB.club){ DEV.club = HB.club; DEV.snaps = []; DEV.since = ''; }
  const s = {d, t:Date.now(), p:hub.dev};
  devMerge([s]);
  try{ const all = devLocalAll(); const mine = (all[k] || []).filter(x=>x.d!==d); mine.push(s); mine.sort((a,b)=>a.d<b.d ? -1 : 1); all[k] = mine.slice(-40); localStorage.setItem(DEV_LOCAL, JSON.stringify(all)); }catch(e){}
  if(CLOUD.db){ try{ await CLOUD.db.doc('board/'+k+'_'+d).set(s); }catch(e){} }
  await devLoad();
}
/* the snapshots earlier than the open save, newest first */
const devEarlier = () => { const d = devToday(); return DEV.snaps.filter(s=>s.d < d).reverse(); };
function devBase(pid){
  if(!HB.dev || !HB.dev.has(pid)) return null;
  const list = devEarlier(); if(!list.length) return null;
  const pick = list.find(s=>s.d===DEV.since) || list[list.length-1];      // default: the earliest
  const then = pick.p[pid]; if(!then) return null;
  return {d:pick.d, now:devBytes(HB.dev.get(pid)), then:devBytes(then)};
}
/* one attribute's change, as the game marks it: a whole-point change with an arrow and the number, or a slanted arrow
   when it has moved at 1-100 precision but not yet by a whole point on the 1-20 scale */
function devMark(base, k){
  if(!base) return '';
  const i = 2 + SAVE_ATT_SLOT_PAGE[k], a = base.then[i], b = base.now[i];
  if(a===b) return '';
  const w = Math.round(b/5) - Math.round(a/5);
  if(w>0) return `<i class="dv up" title="Up ${w} since ${devFmt(base.d)}">▲${w}</i>`;
  if(w<0) return `<i class="dv dn" title="Down ${-w} since ${devFmt(base.d)}">▼${-w}</i>`;
  return b>a ? `<i class="dv up sl" title="Improving, not yet a whole point (since ${devFmt(base.d)})">↗</i>` : `<i class="dv dn sl" title="Declining, not yet a whole point (since ${devFmt(base.d)})">↘</i>`;
}
const SAVE_ATT_SLOT_PAGE = {cr:0,dr:1,fn:2,hd:3,ls:4,mr:5,mv:6,ps:7,pn:8,tk:9,vs:10,hn:11,ae:12,ca:13,cm:14,kc:15,th:16,an:17,dc:18,oo:19,pt:20,rf:21,ft:22,tc:23,lf:24,ri:25,fl:26,cs:27,tm:28,wr:29,lt:30,ec:31,ro:32,tp:33,ac:34,fk:35,st:36,sm:37,pc:38,jm:39,ld:40,bl:42,br:43,ag:45,al:46,nf:50,de:51,cp:52,cc:53};
function devSinceSelect(id){
  const list = devEarlier(); if(!list.length) return '';
  const cur = list.find(s=>s.d===DEV.since) ? DEV.since : list[list.length-1].d;
  return `<label class="field dv-since"><span>Changes since</span><select id="${id}">${list.map(s=>`<option value="${s.d}"${s.d===cur ? ' selected' : ''}>${devFmt(s.d)}</option>`).join('')}</select></label>`;
}
/* the squad's development, for the Team tab */
function devTeamHTML(){
  if(!HB.dev || !HB.dev.size) return '';
  const list = devEarlier(), hide = hideHidden();
  if(!list.length){
    const kept = DEV.snaps.length ? devFmt(DEV.snaps[DEV.snaps.length-1].d) : '';
    return kept ? `<section class="card span12"><div class="sec-h"><span class="lbl">Development</span></div><p class="small">The board kept a snapshot of your squad on ${kept} (in-game). Read a later save from this career and the changes since will show here and on each player's profile.</p></section>` : '';
  }
  const rows = [];
  HB.dev.forEach((hex, pid)=>{ const p = HB.pl.get(pid), b = devBase(pid); if(!p || !b) return;
    let up = 0, dn = 0; const ch = [];
    ATT_KEYS.forEach(k=>{ const i = 2 + SAVE_ATT_SLOT_PAGE[k]; if(i===undefined) return; const w = Math.round(b.now[i]/5) - Math.round(b.then[i]/5);
      if(w>0) up += w; else if(w<0) dn -= w; if(w) ch.push([k, w]); });
    ch.sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]));
    rows.push({pid, p, ca:b.now[0]-b.then[0], up, dn, net:up-dn, ch}); });
  if(!rows.length) return '';
  rows.sort((a,b)=>hide ? b.net-a.net : b.ca-a.ca || b.net-a.net);
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Development</span><span class="sub">Your squad, from the board's own snapshots</span></div>
    <div class="filters">${devSinceSelect('dvTeam')}</div>
    ${tableHTML([{h:'Player', txt:true, f:r=>pLink(r.pid, r.p.name)},
      ...(hide ? [] : [{h:'CA change', f:r=>`<b class="${r.ca>0 ? 'hi' : r.ca<0 ? 'lo' : ''}">${signed(r.ca, 0)}</b>`}]),
      {h:'Points up', f:r=>r.up || '–'}, {h:'Points down', f:r=>r.dn || '–'},
      {h:'Biggest changes', txt:true, f:r=>r.ch.slice(0,5).map(([k,w])=>`${esc(ATT_NAME[k])} <b class="${w>0 ? 'hi' : 'lo'}">${signed(w, 0)}</b>`).join(' · ') || '<span class="muted">No whole-point changes yet</span>'}], rows)}
    <p class="small">Whole points on the 1–20 scale, from the board's snapshots of earlier reads (in-game dates). Profiles also mark smaller movements the 1–20 number doesn't show yet.</p></section>`;
}
function wireDevTeam(host){ const s = host.querySelector('#dvTeam'); if(s) s.addEventListener('change', ()=>{ DEV.since = s.value; renderTab(); }); }

/* ================= SCOUTING =================
   Four views: Search (the whole database with filters on the left), Shortlist, Upgrades for your XI, and Similar
   players (the database ranked by how closely each player's attributes match someone you pick). Filters and the
   view are remembered in this browser. Effectiveness is the board's role and position fit for your tactic; CA, PA and growth
   are the game's hidden ability, and go when hidden information is off for the save. */
const SC_KEY = 'half-space-scout-v1';
const SC_DEF = {view:'search', slot:'best', minAge:0, maxAge:21, minPa:150, maxCa:120, maxVal:0, maxWage:0, minHt:0, pers:'any',
  minMins:0, maxMins:0, minPerf:0, minEff:0, league:'all', pos:[], posMin:15, foot:'any', attMin:[], hideMine:true, activeOnly:true,
  q:'', sort:{k:'pa', d:-1}, shown:50, preset:'gems', how:false, sim:null, simAge:0, simVal:0, simPos:true};
const scState = (()=>{ const st = JSON.parse(JSON.stringify(SC_DEF));
  try{ const d = JSON.parse(localStorage.getItem(SC_KEY)); if(d && typeof d==='object') Object.keys(SC_DEF).forEach(k=>{
    const v = d[k], dv = SC_DEF[k];
    if(k==='sort'){ if(v && typeof v.k==='string' && (v.d===1 || v.d===-1)) st.sort = {k:v.k, d:v.d}; }
    else if(k==='pos'){ if(Array.isArray(v)) st.pos = v.filter(x=>POS_SHOW.some(p=>p[0]===x)); }
    else if(k==='attMin'){ if(Array.isArray(v)) st.attMin = v.filter(a=>Array.isArray(a) && ATT_KEYS.includes(a[0]) && Number.isFinite(a[1])).slice(0,6); }
    else if(k==='sim'){ if(Number.isFinite(v)) st.sim = v; }
    else if(typeof v===typeof dv && v!==null) st[k] = v; }); }catch(e){}
  st.shown = 50; return st; })();
let scSaveT = 0;
const scRemember = () => { clearTimeout(scSaveT); scSaveT = setTimeout(()=>{ try{ localStorage.setItem(SC_KEY, JSON.stringify(Object.assign({}, scState, {shown:50}))); }catch(e){} }, 300); };
const HBleague = club => HB.leagueOf.get(club);

/* presets start a search from a clean slate, keeping your context (football, league, fit, which clubs) */
const PRESETS_SC = {
  gems:{label:'Hidden gems', hidden:true, maxAge:21, minPa:150, maxCa:120, sort:{k:'pa', d:-1}},
  wonder:{label:'Wonderkids', hidden:true, maxAge:19, minPa:160, sort:{k:'pa', d:-1}},
  bargain:{label:'Bargains', hidden:true, maxAge:24, minPa:140, maxVal:10, pers:'good', sort:{k:'pa', d:-1}},
  loan:{label:'Loan targets', maxAge:23, maxMins:900, minEff:12, sort:{k:'eff', d:-1}},
  proven:{label:'Proven performers', maxAge:40, minMins:900, minPerf:70, sort:{k:'perf', d:-1}},
  ready:{label:'Ready now', maxAge:40, sort:{k:'eff', d:-1}},
};
const PRESET_KEYS = ['minAge','maxAge','minPa','maxCa','maxVal','maxWage','minHt','pers','minMins','maxMins','minPerf','minEff','pos','foot','attMin','q'];
function scApplyPreset(k){
  const p = PRESETS_SC[k], st = scState;
  PRESET_KEYS.forEach(x=>{ st[x] = JSON.parse(JSON.stringify(SC_DEF[x])); });
  Object.assign(st, {maxAge:40, minPa:1, maxCa:200}, JSON.parse(JSON.stringify(p)), {preset:k, shown:50});
  delete st.label; delete st.hidden;
}

/* how each player compares with whoever plays that slot for you now */
function incumbentEff(){
  return S.players.map((q,i)=>{ const id = savePid(q.pid), s = id && HB.sc.get(id); return s ? slotScore(s, i).both : null; });
}
function scoutRows(){
  const st = scState, mine = HB.club, out = [], hide = hideHidden();
  const women = HB.hasSex && SEX.v==='w', q = st.q ? norm(st.q) : '';
  const posIdx = st.pos.map(k=>POS_KEYS.indexOf(k)), atts = st.attMin.map(([k,v])=>[ATT_KEYS.indexOf(k), v]);
  const lf = ATT_KEYS.indexOf('lf'), ri = ATT_KEYS.indexOf('ri');
  HB.sc.forEach((s, pid)=>{
    if(!hide && (s.pa<st.minPa || s.ca>st.maxCa)) return;
    if(st.maxVal && (!valueOk(s) || s.value>st.maxVal*1e6)) return;
    if(st.maxWage && s.wage>st.maxWage*1e3) return;
    if(posIdx.length && !posIdx.some(i=>s.pos.charCodeAt(i)-96>=st.posMin)) return;
    for(const [i,v] of atts) if(s.att.charCodeAt(i)-96 < v) return;
    if(st.foot!=='any'){ const L = s.att.charCodeAt(lf)-96, R = s.att.charCodeAt(ri)-96;
      if(st.foot==='left' ? L<15 : st.foot==='right' ? R<15 : Math.min(L,R)<14) return; }
    if(!sexOk(pid)) return;
    const p = HB.pl.get(pid); if(!p) return;
    if(p.mins<st.minMins || (st.maxMins && p.mins>st.maxMins)) return;
    if(st.hideMine && (p.club===mine || HB.loan.get(pid)===mine)) return;
    if(st.activeOnly && women ? !HB.activeW.has(p.club) : st.activeOnly && HB.active.size && !HB.active.has(p.club)) return;
    const age = ageOf(s); if(age!==null && (age>st.maxAge || age<st.minAge)) return;
    if(st.minHt && (s.ht || 0)<st.minHt) return;
    if(st.league!=='all' && HBleague(p.club)!==+st.league) return;
    if(q && !norm(p.name).includes(q)) return;
    if(st.pers!=='any'){ const l = persLabel(s); if(st.pers==='good' ? !GOOD_PERS.includes(l) : st.pers==='notbad' ? BAD_PERS.includes(l) : l!==st.pers) return; }
    out.push({pid, s, p, age});
  });
  const inc = incumbentEff();
  const kept = [];
  out.forEach(r=>{ if(st.slot==='best'){ const b = bestSlot(r.s); r.eff = b.both; r.slot = b.i; } else { const i = +st.slot; r.eff = slotScore(r.s, i).both; r.slot = i; }
    if(st.minEff && r.eff<st.minEff) return;
    r.vs = inc[r.slot]===null ? null : r.eff - inc[r.slot];
    r.perf = perfScore(r.p, r.slot);
    if(st.minPerf && (r.perf===null || r.perf<st.minPerf)) return;
    kept.push(r); });
  return kept;
}
const starBtn = pid => `<button class="star" data-slt="${pid}" aria-pressed="${slHas(pid)}" aria-label="${slHas(pid) ? 'On your shortlist' : 'Add to shortlist'}" title="${slHas(pid) ? 'On your shortlist' : 'Add to shortlist'}">${slHas(pid) ? '★' : '☆'}</button>`;
const SC_COLS = [
  {k:'name', h:'Player', txt:true, v:r=>r.p.name, f:r=>`${starBtn(r.pid)}<button class="lnk" data-open="${r.pid}">${esc(r.p.name)}</button>`},
  {k:'age', h:'Age', v:r=>r.age ?? 99, f:r=>r.age ?? '–'},
  {k:'ht', h:'Height', off:true, v:r=>r.s.ht || 0, f:r=>r.s.ht ? r.s.ht+' cm' : '–'},
  {k:'club', h:'Club', txt:true, v:r=>clubShort(r.p.club), f:r=>esc(clubShort(r.p.club))},
  {k:'league', h:'League', txt:true, v:r=>HBleague(r.p.club)!==undefined ? compShort(HBleague(r.p.club)) : '', f:r=>HBleague(r.p.club)!==undefined ? esc(compShort(HBleague(r.p.club))) : '<span class="muted">–</span>'},
  {k:'pos', h:'Positions', txt:true, v:r=>naturalPos(r.s), f:r=>esc(naturalPos(r.s))},
  {k:'slot', h:'Fits', txt:true, v:r=>slotLabel(r.slot), f:r=>slotLabel(r.slot)},
  {k:'eff', h:'Effectiveness', v:r=>r.eff, f:r=>`<b class="${effBand(r.eff)}">${f1(r.eff)}</b>`},
  {k:'vs', h:'vs your XI', v:r=>r.vs ?? -99, f:r=>r.vs===null ? '–' : `<span class="${r.vs>=.5 ? 'hi' : r.vs<=-1.5 ? 'lo' : 'muted'}">${signed(r.vs, 1)}</span>`},
  {k:'perf', h:'Performance', v:r=>r.perf ?? -1, f:r=>`<b class="${perfBand(r.perf)}">${fmtPerf(r.perf)}</b>`},
  {k:'ca', h:'CA', v:r=>r.s.ca, f:r=>r.s.ca},
  {k:'pa', h:'PA', v:r=>r.s.pa, f:r=>`<b>${r.s.pa}</b>`},
  {k:'grow', h:'Growth', v:r=>r.s.pa-r.s.ca, f:r=>`+${r.s.pa-r.s.ca}`},
  {k:'pers', h:'Personality', txt:true, v:r=>persLabel(r.s), f:r=>`<span class="${persClass(persLabel(r.s))}">${esc(persLabel(r.s) || '–')}</span>`},
  {k:'value', h:'Value', v:r=>valueOk(r.s) ? r.s.value : -1, f:r=>fmtValue(r.s)},
  {k:'wage', h:'Wage p/w', v:r=>r.s.wage, f:r=>fmtMoney(r.s.wage)},
  {k:'mins', h:'Mins', v:r=>r.p.mins, f:r=>r.p.mins.toLocaleString('en-GB')},
  {k:'avg', h:'Av Rat', off:true, v:r=>r.p.avg===null ? -1 : r.p.avg, f:r=>r.p.avg===null ? '–' : r.p.avg.toFixed(2)},
];
const HIDDEN_COLS = ['ca','pa','grow'];
const ATT_PICK = [['Technical', ['cr','dr','fn','ft','hd','ls','mr','ps','tk','tc','cs','fk','lt','pn']], ['Mental', ['ag','an','br','cp','cc','dc','de','fl','ld','mv','pt','tm','vs','wr']],
  ['Physical', ['ac','al','bl','jm','nf','pc','sm','st']], ['Goalkeeping', ['ae','cm','ec','hn','kc','oo','rf','ro','tp','th','ca']]];

/* ---- the filters panel ---- */
function scFiltersHTML(){
  const st = scState, hide = hideHidden(), leagues = hubComps().filter(x=>x.i.league);
  const num = (id, val, min, max, ph) => `<input type="number" id="${id}" min="${min}" max="${max}" value="${val || ''}" placeholder="${ph || ''}" inputmode="numeric">`;
  const slotOpts = S.players.map((_,i)=>`<option value="${i}"${String(i)===String(st.slot)?' selected':''}>${esc(slotLabel(i))} · ${esc(slotRoles(i))}</option>`).join('');
  const attOpts = cur => ATT_PICK.map(([g, ks])=>`<optgroup label="${g}">${ks.map(k=>`<option value="${k}"${k===cur?' selected':''}>${esc(ATT_NAME[k])}</option>`).join('')}</optgroup>`).join('');
  const persList = [...GOOD_PERS, 'Balanced', 'Light-Hearted', 'Jovial', 'Fairly Ambitious', 'Very Ambitious', 'Fairly Loyal', 'Loyal', 'Very Loyal', 'Fairly Sporting', 'Sporting', ...BAD_PERS];
  return `<div class="sf-g"><div class="sf-h">Player</div>
      <label class="field"><span>Name</span><input type="search" id="sQ" value="${esc(st.q)}" placeholder="Search by name" autocomplete="off"></label>
      <div class="sf-row"><label class="field"><span>Age from</span>${num('sAgeMin', st.minAge, 14, 45, 'Any')}</label><label class="field"><span>to</span>${num('sAge', st.maxAge>=40 ? '' : st.maxAge, 14, 45, 'Any')}</label></div>
      <div class="sf-row"><label class="field"><span>Height at least (cm)</span>${num('sHt', st.minHt, 140, 220, 'Any')}</label>
        <label class="field"><span>Foot</span><select id="sFoot">${[['any','Either'],['left','Strong left (15+)'],['right','Strong right (15+)'],['both','Both (14+)']].map(([v,l])=>`<option value="${v}"${st.foot===v?' selected':''}>${l}</option>`).join('')}</select></label></div>
      ${HB.hasSex ? sexSwitch() : ''}</div>
    <div class="sf-g"><div class="sf-h">Position</div>
      <div class="chips sm sf-pos">${POS_SHOW.map(([k,l])=>`<button class="chip" data-spos="${k}" aria-pressed="${st.pos.includes(k)}">${l}</button>`).join('')}</div>
      <label class="field"><span>Rated at least</span><select id="sPosMin">${[[12,'12 of 20'],[15,'15 of 20'],[18,'18 of 20'],[20,'20 of 20']].map(([v,l])=>`<option value="${v}"${st.posMin===v?' selected':''}>${l}</option>`).join('')}</select></label></div>
    <div class="sf-g"><div class="sf-h">Your tactic</div>
      <label class="field"><span>Fit for</span><select id="sSlot"><option value="best"${st.slot==='best'?' selected':''}>Best position in your tactic</option>${slotOpts}</select></label>
      <label class="field"><span>Effectiveness at least</span>${num('sEff', st.minEff, 0, 20, 'Any')}</label></div>
    ${hide ? '' : `<div class="sf-g"><div class="sf-h">Ability (hidden)</div><div class="sf-row">
      <label class="field"><span>PA at least</span>${num('sPa', st.minPa>1 ? st.minPa : '', 1, 200, 'Any')}</label><label class="field"><span>CA at most</span>${num('sCa', st.maxCa<200 ? st.maxCa : '', 1, 200, 'Any')}</label></div></div>`}
    <div class="sf-g"><div class="sf-h">This season</div><div class="sf-row">
      <label class="field"><span>Minutes from</span>${num('sMins', st.minMins, 0, 6000, '0')}</label><label class="field"><span>to</span>${num('sMaxMins', st.maxMins, 0, 6000, 'Any')}</label></div>
      <label class="field"><span>Performance at least (0–100)</span>${num('sPerf', st.minPerf, 0, 100, 'Any')}</label></div>
    <div class="sf-g"><div class="sf-h">Market</div><div class="sf-row">
      <label class="field"><span>Value up to (£M)</span>${num('sVal', st.maxVal, 0, 500, 'Any')}</label><label class="field"><span>Wage up to (£K p/w)</span>${num('sWage', st.maxWage, 0, 2000, 'Any')}</label></div>
      ${HB.hasSex && SEX.v==='w' ? '' : `<label class="field"><span>League</span><select id="sLeague"><option value="all">All leagues</option>${leagues.map(x=>`<option value="${x.c}"${String(x.c)===String(st.league)?' selected':''}>${esc(compLong(x.c))}</option>`).join('')}</select></label>`}
      <label class="check"><input type="checkbox" id="sMine"${st.hideMine?' checked':''}> Hide my players</label>
      <label class="check"><input type="checkbox" id="sActive"${st.activeOnly?' checked':''}> Only clubs playing in your save</label></div>
    <div class="sf-g"><div class="sf-h">Character</div>
      <label class="field"><span>Personality</span><select id="sPers"><option value="any">Any</option><option value="good"${st.pers==='good'?' selected':''}>Good personalities only</option><option value="notbad"${st.pers==='notbad'?' selected':''}>Exclude bad personalities</option>${persList.map(l=>`<option${st.pers===l?' selected':''}>${l}</option>`).join('')}</select></label></div>
    <div class="sf-g"><div class="sf-h">Attributes</div>
      ${st.attMin.map(([k,v],n)=>`<div class="sf-att"><select data-satt="${n}" aria-label="Attribute">${attOpts(k)}</select><input type="number" data-sattv="${n}" min="1" max="20" value="${v}" aria-label="At least"><button class="btn sm" data-sattx="${n}" aria-label="Remove">×</button></div>`).join('')}
      ${st.attMin.length<6 ? '<button class="btn sm" id="sAttAdd">+ Add an attribute minimum</button>' : ''}</div>
    <button class="btn" id="sReset">Clear all filters</button>`;
}
function wireScFilters(host){
  const st = scState, re = () => { st.preset = null; st.shown = 50; scRemember(); renderScout(); };
  const numIn = (id, k, f) => { const el = host.querySelector('#'+id); if(el) el.addEventListener('change', ()=>{ st[k] = f(el.value==='' ? null : +el.value); re(); }); };
  numIn('sAgeMin', 'minAge', v=>v===null ? 0 : Math.max(0, Math.min(45, v)));
  numIn('sAge', 'maxAge', v=>v===null ? 40 : Math.max(14, Math.min(45, v)));
  numIn('sHt', 'minHt', v=>v===null ? 0 : Math.max(0, Math.min(220, v)));
  numIn('sEff', 'minEff', v=>v===null ? 0 : Math.max(0, Math.min(20, v)));
  numIn('sPa', 'minPa', v=>v===null ? 1 : Math.max(1, Math.min(200, v)));
  numIn('sCa', 'maxCa', v=>v===null ? 200 : Math.max(1, Math.min(200, v)));
  numIn('sMins', 'minMins', v=>v===null ? 0 : Math.max(0, v));
  numIn('sMaxMins', 'maxMins', v=>v===null ? 0 : Math.max(0, v));
  numIn('sPerf', 'minPerf', v=>v===null ? 0 : Math.max(0, Math.min(100, v)));
  numIn('sVal', 'maxVal', v=>v===null ? 0 : Math.max(0, v));
  numIn('sWage', 'maxWage', v=>v===null ? 0 : Math.max(0, v));
  const sel = (id, k, f=(v=>v)) => { const el = host.querySelector('#'+id); if(el) el.addEventListener('change', ()=>{ st[k] = f(el.value); re(); }); };
  sel('sFoot', 'foot'); sel('sPosMin', 'posMin', v=>+v); sel('sSlot', 'slot'); sel('sLeague', 'league'); sel('sPers', 'pers');
  const chk = (id, k) => { const el = host.querySelector('#'+id); if(el) el.addEventListener('change', ()=>{ st[k] = el.checked; re(); }); };
  chk('sMine', 'hideMine'); chk('sActive', 'activeOnly');
  host.querySelectorAll('[data-spos]').forEach(b=>b.addEventListener('click', ()=>{ const k = b.dataset.spos; st.pos = st.pos.includes(k) ? st.pos.filter(x=>x!==k) : [...st.pos, k]; re(); }));
  host.querySelectorAll('[data-satt]').forEach(el=>el.addEventListener('change', ()=>{ st.attMin[+el.dataset.satt][0] = el.value; re(); }));
  host.querySelectorAll('[data-sattv]').forEach(el=>el.addEventListener('change', ()=>{ st.attMin[+el.dataset.sattv][1] = Math.max(1, Math.min(20, +el.value || 1)); re(); }));
  host.querySelectorAll('[data-sattx]').forEach(el=>el.addEventListener('click', ()=>{ st.attMin.splice(+el.dataset.sattx, 1); re(); }));
  const add = host.querySelector('#sAttAdd'); if(add) add.addEventListener('click', ()=>{ const used = st.attMin.map(a=>a[0]); st.attMin.push([['pc','ac','ps','vs','fn','tk'].find(k=>!used.includes(k)) || 'dc', 15]); re(); });
  host.querySelector('#sReset').addEventListener('click', ()=>{ PRESET_KEYS.forEach(x=>{ st[x] = JSON.parse(JSON.stringify(SC_DEF[x])); }); Object.assign(st, {maxAge:40, minPa:1, maxCa:200}); re(); });
  const q = host.querySelector('#sQ');
  q.addEventListener('input', ()=>{ clearTimeout(q._t); q._t = setTimeout(()=>{ st.q = q.value; st.shown = 50; scRemember(); renderScout(); const n = $('#sQ'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); });
  wireSex(host, renderScout);
}

/* ---- similar players ---- */
const SIM_OUT = ATT_PICK.slice(0,3).flatMap(g=>g[1]), SIM_GK = ATT_PICK[3][1].concat(['an','cc','cp','dc','pt','ag','al','jm']);
function similarRows(pid){
  const t = HB.sc.get(pid); if(!t) return [];
  const st = scState, hide = hideHidden(), tp = HB.pl.get(pid);
  const gk = t.pos.charCodeAt(POS_KEYS.indexOf('goa'))-96 >= 15, keys = (gk ? SIM_GK : SIM_OUT).map(k=>ATT_KEYS.indexOf(k));
  /* his main positions: the ones he's rated 15+ in, the best first */
  const main = POS_SHOW.map(([k])=>[POS_KEYS.indexOf(k), t.pos.charCodeAt(POS_KEYS.indexOf(k))-96]).filter(x=>x[1]>=15).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
  /* attributes his best role in your tactic relies on count more: key three times, the role's others one and a half,
     the rest half */
  const b = bestSlot(t), sp = S.players[b.i], wt = {};
  [sp.ip, sp.oop].forEach(r=>{ const [k, sec] = FIT_SPLIT[r] || [[],[]]; k.forEach(a=>{ wt[a] = 3; }); sec.forEach(a=>{ if(!wt[a]) wt[a] = 1.5; }); });
  const W = keys.map(i=>wt[ATT_KEYS[i]] || .5), WS = W.reduce((x,y)=>x+y, 0);
  const tv = keys.map(i=>t.att.charCodeAt(i)-96), out = [];
  const tSex = sexOf(pid);
  HB.sc.forEach((s, id)=>{
    if(id===pid) return;
    const p = HB.pl.get(id); if(!p) return;
    if(sexOf(id)!==tSex) return;
    if(st.hideMine && (p.club===HB.club || HB.loan.get(id)===HB.club)) return;
    if(st.simPos && main.length && !main.some(i=>s.pos.charCodeAt(i)-96>=15)) return;
    if(st.simVal && (!valueOk(s) || s.value>st.simVal*1e6)) return;
    if(st.simAge){ const a = ageOf(s); if(a===null || a>st.simAge) return; }
    let d = 0; for(let j=0;j<keys.length;j++) d += W[j]*Math.abs((s.att.charCodeAt(keys[j])-96) - tv[j]);
    const md = d/WS; if(md>3) return;
    out.push({pid:id, s, p, md});
  });
  out.sort((a,b)=>a.md-b.md);
  return out.slice(0, 40).map(r=>{ const diffs = keys.map((i,j)=>[ATT_KEYS[i], (r.s.att.charCodeAt(i)-96) - tv[j]]).filter(x=>(wt[x[0]] || 0)>=1.5).sort((a,b)=>b[1]-a[1]);
    return Object.assign(r, {age:ageOf(r.s), sim:Math.max(0, 100 - r.md*12), better:diffs.filter(x=>x[1]>=2).slice(0,3), worse:diffs.filter(x=>x[1]<=-2).reverse().slice(0,3)}); });
}
function similarHTML(){
  const st = scState, t = st.sim && HB.sc.get(st.sim) ? st.sim : null, tp = t && HB.pl.get(t), ts = t && HB.sc.get(t);
  const squad = [...HB.pl.values()].filter(p=>(p.club===HB.club || HB.loan.get(p.pid)===HB.club) && HB.sc.has(p.pid)).sort((a,b)=>b.mins-a.mins);
  const ages = [[0,'Any age'],[21,'21 or under'],[24,'24 or under'],[27,'27 or under'],[30,'30 or under']], vals = [[0,'Any value'],[5,'Up to £5M'],[10,'£10M'],[20,'£20M'],[40,'£40M'],[80,'£80M']];
  const opt = (list, cur) => list.map(([v,l])=>`<option value="${v}"${v===cur?' selected':''}>${l}</option>`).join('');
  let body = '<p class="small">Pick a player and the database is ranked by how closely each player\'s attributes match his. Use it to find a cheaper or younger version of someone, or cover for a player you\'re about to lose.</p>';
  if(t){
    const rows = similarRows(t), hide = hideHidden(), slot = bestSlot(ts).i;
    body = rows.length ? tableHTML([
      {h:'Player', txt:true, f:r=>`${starBtn(r.pid)}<button class="lnk" data-open="${r.pid}">${esc(r.p.name)}</button>`},
      {h:'Match', f:r=>`<b>${Math.round(r.sim)}%</b>`}, {h:'Age', f:r=>r.age ?? '–'}, {h:'Club', txt:true, f:r=>esc(clubShort(r.p.club))},
      {h:'Positions', txt:true, f:r=>esc(naturalPos(r.s))},
      {h:`Effectiveness as ${slotLabel(slot)}`, f:r=>{ const e = slotScore(r.s, slot).both; return `<b class="${effBand(e)}">${f1(e)}</b>`; }},
      {h:'Better at', txt:true, f:r=>r.better.map(([k,d])=>`${esc(ATT_NAME[k])} <b class="hi">+${d}</b>`).join(' · ') || '<span class="muted">–</span>'},
      {h:'Weaker at', txt:true, f:r=>r.worse.map(([k,d])=>`${esc(ATT_NAME[k])} <b class="lo">${d}</b>`).join(' · ') || '<span class="muted">–</span>'},
      ...(hide ? [] : [{h:'CA / PA', f:r=>`${r.s.ca} / ${r.s.pa}`}]),
      {h:'Value', f:r=>fmtValue(r.s)}, {h:'Wage p/w', f:r=>fmtMoney(r.s.wage)},
    ], rows) + `<p class="small">Match compares every ${ts.pos.charCodeAt(POS_KEYS.indexOf('goa'))-96>=15 ? 'goalkeeping and the key mental and physical' : 'technical, mental and physical'} attribute, weighted to what his best role in your tactic (${esc(slotRoles(slot))}) relies on: its key attributes count three times, its other attributes one and a half times, the rest half. 100% would be identical; each point of average difference costs 12. ${st.simPos ? 'Only players rated 15+ in his main positions are included.' : ''} "Better at" and "Weaker at" are the biggest differences in that role's attributes, by at least 2.</p>`
      : '<p class="small">No one is close enough with these limits. Loosen the age or value limit, or include other positions.</p>';
  }
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Similar players</span>${tp ? `<span class="sub">Like ${esc(tp.name)}, ${esc(naturalPos(ts))}, ${ageOf(ts) ?? '–'}</span>` : ''}</div>
    <div class="filters">
      <label class="field grow"><span>Your player</span><select id="simSel"><option value="">Pick one of your players…</option>${squad.map(p=>`<option value="${p.pid}"${p.pid===t?' selected':''}>${esc(p.name)} · ${esc(naturalPos(HB.sc.get(p.pid)))}</option>`).join('')}</select></label>
      <label class="field grow"><span>Or anyone</span><input type="search" id="simQ" placeholder="Start typing a name" autocomplete="off"><ul class="sim-sugg" id="simList"></ul></label>
      <label class="field"><span>Age</span><select id="simAge">${opt(ages, st.simAge)}</select></label>
      <label class="field"><span>Value</span><select id="simVal">${opt(vals, st.simVal)}</select></label>
      <label class="check"><input type="checkbox" id="simPos"${st.simPos?' checked':''}> Same main positions</label>
      <label class="check"><input type="checkbox" id="simMine"${st.hideMine?' checked':''}> Hide my players</label>
    </div>${body}</section>`;
}
function wireSimilar(host){
  const st = scState, re = () => { scRemember(); renderScout(); };
  const s = host.querySelector('#simSel'); if(s) s.addEventListener('change', ()=>{ st.sim = s.value ? +s.value : null; re(); });
  [['simAge','simAge'],['simVal','simVal']].forEach(([id,k])=>{ const el = host.querySelector('#'+id); if(el) el.addEventListener('change', ()=>{ st[k] = +el.value; re(); }); });
  const pos = host.querySelector('#simPos'); if(pos) pos.addEventListener('change', ()=>{ st.simPos = pos.checked; re(); });
  const mine = host.querySelector('#simMine'); if(mine) mine.addEventListener('change', ()=>{ st.hideMine = mine.checked; re(); });
  const q = host.querySelector('#simQ'), list = host.querySelector('#simList');
  if(q) q.addEventListener('input', ()=>{ list.innerHTML = cmpSearch(q.value).map(p=>`<li><button data-simpick="${p.pid}"><b>${esc(p.name)}</b> <small>${esc(clubShort(p.club))} · ${esc(naturalPos(HB.sc.get(p.pid)))}</small></button></li>`).join('');
    list.querySelectorAll('[data-simpick]').forEach(b=>b.addEventListener('click', ()=>{ st.sim = +b.dataset.simpick; re(); })); });
}
/* from a profile: "Find similar" */
function findSimilar(pid){ scState.view = 'similar'; scState.sim = pid; scRemember(); closeProfile(); S.tab = 'scout'; renderTab(); save(); window.scrollTo(0,0); }

/* ---- the tab ---- */
function renderScout(){
  const host = $('#scoutView');
  if(!HB || !HB.sc || !HB.sc.size){ host.innerHTML = emptyHub('Scouting').replace('Load your save to fill this in.', HB ? 'This needs player attributes, which this page couldn\'t read from your last load. Load your save again.' : 'Load your save to fill this in.'); wireHubInputs(host); return; }
  const st = scState, hide = hideHidden(), t0 = performance.now();
  if(SL.key!==slKey()) slLoadLocal();
  const views = [['search','Search'],['shortlist',`Shortlist${SL.pids.length ? ` (${SL.pids.length})` : ''}`],['upgrades','Upgrades for your XI'],['similar','Similar players'],['youth','Youth elsewhere']];
  const nav = `<nav class="span12 sc-nav seg" aria-label="Scouting">${views.map(([k,l])=>`<button data-sview="${k}" aria-pressed="${st.view===k}">${l}</button>`).join('')}</nav>`;
  let body = '';
  if(st.view==='shortlist') body = shortlistHTML();
  else if(st.view==='upgrades'){ if(!UPG.res || UPG.sig!==upgSig()){ UPG.res = findUpgrades(); UPG.sig = upgSig(); } body = upgradesHTML(); }
  else if(st.view==='similar') body = similarHTML();
  else if(st.view==='youth') body = youthHTML();
  else {
    /* with hidden information off for this save, CA, PA and growth go, and so do the presets built on potential */
    if(hide && ((st.preset && PRESETS_SC[st.preset] && PRESETS_SC[st.preset].hidden) || HIDDEN_COLS.includes(st.sort.k))) scApplyPreset('ready');
    const cols = (hide ? SC_COLS.filter(c=>!HIDDEN_COLS.includes(c.k)) : SC_COLS).filter(c=>!(HB.hasSex && SEX.v==='w' && c.k==='league'));
    const rows = scoutRows();
    const col = cols.find(c=>c.k===st.sort.k) || cols.find(c=>c.k==='eff');
    rows.sort((a,b)=>{ const x = col.v(a), y = col.v(b); return (typeof x==='string' ? x.localeCompare(y) : x-y)*st.sort.d || b.eff-a.eff; });
    body = `<aside class="card span3 sc-filt"><details class="sf-wrap" id="sfWrap" open><summary class="sec-h"><span class="lbl">Filters</span></summary>${scFiltersHTML()}</details></aside>
      <section class="card span9 sc-res">
        <div class="sec-h"><span class="lbl">Search</span><span class="sub">${rows.length.toLocaleString('en-GB')} of ${HB.sc.size.toLocaleString('en-GB')} players match</span></div>
        <div class="chips">${Object.entries(PRESETS_SC).filter(([,p])=>!hide || !p.hidden).map(([k,p])=>`<button class="chip" data-preset="${k}" aria-pressed="${st.preset===k}">${p.label}</button>`).join('')}</div>
        <details class="how" id="sHow"${st.how ? ' open' : ''}><summary>How the presets and numbers work</summary><p class="small">${scHowText(hide)}</p></details>
        ${rows.length ? tableHTML(cols, rows.slice(0, st.shown), {id:'scout', sort:st.sort}) : '<p class="small">No one matches. Clear a filter on the left, or start from a preset.</p>'}
        ${rows.length>st.shown ? `<button class="btn" id="sMore">Show ${Math.min(50, rows.length-st.shown)} more of ${(rows.length-st.shown).toLocaleString('en-GB')}</button>` : ''}
      </section>`;
  }
  host.innerHTML = nav + body;
  host.querySelectorAll('[data-sview]').forEach(b=>b.addEventListener('click', ()=>{ st.view = b.dataset.sview; scRemember(); renderScout(); }));
  host.querySelectorAll('[data-slt]').forEach(b=>b.addEventListener('click', e=>{ e.stopPropagation(); slToggle(+b.dataset.slt); renderScout(); }));
  if(st.view==='search'){
    wireScFilters(host);
    const fw = $('#sfWrap'); if(fw && window.matchMedia && matchMedia('(max-width:1000px)').matches && !st.filtOpen) fw.open = false;
    if(fw) fw.addEventListener('toggle', ()=>{ st.filtOpen = fw.open; });
    host.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click', ()=>{ scApplyPreset(b.dataset.preset); scRemember(); renderScout(); }));
    $('#sHow').addEventListener('toggle', e=>{ st.how = e.target.open; scRemember(); });
    const more = $('#sMore'); if(more) more.addEventListener('click', ()=>{ st.shown += 50; renderScout(); });
    host.querySelectorAll('thead button').forEach(b=>b.addEventListener('click', ()=>{ const k = b.dataset.k; st.sort = st.sort.k===k ? {k, d:-st.sort.d} : {k, d: ['name','club','league','pos','slot','age','value','wage','pers'].includes(k) ? 1 : -1}; scRemember(); renderScout(); }));
  }
  if(st.view==='shortlist') wireShortlist(host);
  if(st.view==='upgrades') wireUpgrades(host);
  if(st.view==='similar') wireSimilar(host);
  if(st.view==='youth') wireYouth(host);
  scState._ms = performance.now()-t0;
}
function scHowText(hide){
  return `${hide ? '' : 'Hidden gems are young players whose potential is well above what they can do now; Wonderkids have the highest potential; Bargains are players 24 or under with PA 140+, a good personality and a value of £10M or less. '}Loan targets are 23 or under, have played 900 minutes or fewer this season and would already be 12+ effective in your tactic; Proven performers have played 900+ minutes and score 70+ on performance; Ready now ranks everyone by effectiveness in your tactic.
    "vs your XI" is a player's effectiveness minus that of whoever is in the same slot on the board now. Effectiveness is the board's role fit (key attributes count three times, the rest once) and position fit (the game's own weighting of attributes for the position, learned from the save), counted equally and scaled by how well he knows the position. Performance (0–100) takes this season's numbers per 90, weighted to the position and the roles in your tactic, moved to the level of opposition your club faces and ranked against players who faced similar opposition, so 50 is a typical regular there; players with 450–900 minutes are pulled towards the typical value. Value is the figure the save holds (the game shows a range around it); about 3,000 players hold a £300M placeholder, shown as "Not set" and left out when you set a maximum value. "Only clubs playing in your save" keeps to clubs with competitive fixtures this season. Women are only ranked against women, and the save keeps no women's competition names, so the League filter is for men only.${hide ? '' : ' CA and PA are the game\'s hidden ability ratings (1–200), read straight from the save, so this shows more than your scouts would.'}`;
}


/* ---- youth and reserve players at other clubs (your own are on the Team tab) ----
   Growth is PA minus CA, the room the game gives a player to improve. With hidden information off, it goes, and the
   view leans on what you can see: effectiveness, age, Determination and the board's own development snapshots. */
const YOUTH = {maxAge:21, minPa:140, maxVal:0, pos:''};
function youthHTML(){
  const hide = hideHidden();
  /* elsewhere: players in other clubs' youth and reserve squads */
  const y = YOUTH, others = [];
  {
    HB.sc.forEach((s, pid)=>{ if(!s.youth) return; const p = HB.pl.get(pid); if(!p || p.club===HB.club || !sexOk(pid)) return;
      const age = ageOf(s); if(age===null || age>y.maxAge) return;
      if(!hide && s.pa<y.minPa) return;
      if(y.maxVal && (!valueOk(s) || s.value>y.maxVal*1e6)) return;
      if(y.pos && s.pos.charCodeAt(POS_KEYS.indexOf(y.pos))-96 < 15) return;
      others.push({pid, s, p, age}); });
    others.forEach(r=>{ r.b = bestSlot(r.s); });
    others.sort((a,b)=>hide ? b.b.both-a.b.both : b.s.pa-a.s.pa || (b.s.pa-b.s.ca)-(a.s.pa-a.s.ca));
  }
  const OTH = [
    {h:'Player', txt:true, f:r=>`${starBtn(r.pid)}${pLink(r.pid, r.p.name)}`},
    {h:'Age', f:r=>r.age}, {h:'Club', txt:true, f:r=>esc(clubShort(r.p.club))}, {h:'Positions', txt:true, f:r=>esc(naturalPos(r.s))},
    ...(hide ? [] : [{h:'CA', f:r=>r.s.ca}, {h:'PA', f:r=>`<b>${r.s.pa}</b>`}, {h:'Growth', f:r=>`+${r.s.pa-r.s.ca}`}]),
    {h:'Best fit', txt:true, f:r=>`${slotLabel(r.b.i)} <b class="${effBand(r.b.both)}">${f1(r.b.both)}</b>`},
    {h:'Determination', f:r=>attOf(r.s, 'de')},
    {h:'Personality', txt:true, f:r=>`<span class="${persClass(persLabel(r.s))}">${esc(persLabel(r.s) || '–')}</span>`},
    {h:'Value', f:r=>fmtValue(r.s)},
  ];
  const opt = (list, cur) => list.map(([v,l])=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${l}</option>`).join('');
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Youth and reserve players elsewhere</span><span class="sub">${others.length.toLocaleString('en-GB')} players in other clubs' youth and reserve squads</span></div>
      <div class="filters">
        <label class="field"><span>Age</span><select id="yAge">${opt([[17,'17 or under'],[18,'18 or under'],[19,'19 or under'],[21,'21 or under'],[23,'23 or under']], y.maxAge)}</select></label>
        ${hide ? '' : `<label class="field"><span>PA at least</span><select id="yPa">${opt([[120,'120'],[140,'140'],[150,'150'],[160,'160'],[170,'170']], y.minPa)}</select></label>`}
        <label class="field"><span>Value</span><select id="yVal">${opt([[0,'Any value'],[1,'Up to £1M'],[5,'£5M'],[10,'£10M'],[20,'£20M']], y.maxVal)}</select></label>
        <label class="field"><span>Position (15+)</span><select id="yPos"><option value="">Any</option>${POS_SHOW.map(([k,l])=>`<option value="${k}"${y.pos===k?' selected':''}>${l}</option>`).join('')}</select></label>
      </div>
      ${others.length ? tableHTML(OTH, others.slice(0, 60)) : '<p class="small">No one matches. Widen the age or lower the PA.</p>'}
      <p class="small">${hide ? 'Sorted by effectiveness in your tactic.' : 'Sorted by PA, then growth.'} The top 60 are shown.</p></section>`;
}
function wireYouth(host){
  [['yAge','maxAge'],['yPa','minPa'],['yVal','maxVal']].forEach(([id,k])=>{ const el = host.querySelector('#'+id); if(el) el.addEventListener('change', ()=>{ YOUTH[k] = +el.value; renderScout(); }); });
  const p = host.querySelector('#yPos'); if(p) p.addEventListener('change', ()=>{ YOUTH.pos = p.value; renderScout(); });
}

/* ================= YOUTH DEVELOPMENT (Team tab) =================
   Which of your young players are worth developing for this tactic. For each, the board estimates how effective he
   could become in each slot if he reached his potential: today's effectiveness plus the room he has (PA − CA) times
   how much effectiveness rises with CA in that slot. That rate comes from the save: across every player who knows
   the slot's positions (15+), how effectiveness there moves with CA. It's an estimate of a ceiling, not a forecast:
   training, minutes and personality decide how much of the potential is reached. */
const YD = {maxAge:21, cache:null, sig:''};
function slotCaRates(){
  const sig = upgSig(); if(YD.cache && YD.sig===sig) return YD.cache;
  const rates = S.players.map((q, i)=>{
    const a = POS_KEYS.indexOf(famKey(q.ip_at)), b = POS_KEYS.indexOf(famKey(q.oop_at));
    let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, k = 0;
    HB.sc.forEach(s=>{ if((k++ % 3) || s.pos.charCodeAt(a)-96 < 15 || s.pos.charCodeAt(b)-96 < 15) return;
      const y = slotScore(s, i).both, x = s.ca; n++; sx += x; sy += y; sxx += x*x; sxy += x*y; });
    const v = n>50 ? (sxx - sx*sx/n) : 0;
    return v>0 ? Math.max(0, (sxy - sx*sy/n)/v) : .05;
  });
  YD.cache = rates; YD.sig = sig; return rates;
}
function youthDevRows(){
  const hide = hideHidden(), inc = incumbentEff(), rate = hide ? null : slotCaRates();
  const rows = [];
  HB.sc.forEach((s, pid)=>{
    const p = HB.pl.get(pid); if(!p || !(p.club===HB.club || HB.loan.get(pid)===HB.club)) return;
    const age = ageOf(s); if(age===null || age>YD.maxAge) return;
    /* each slot: effectiveness now, and the ceiling if he reached his potential */
    let best = null;
    S.players.forEach((q, i)=>{ const now = slotScore(s, i).both, ceil = hide ? now : Math.min(20, now + rate[i]*Math.max(0, s.pa-s.ca));
      const gap = inc[i]===null ? null : ceil - inc[i];
      if(!best || ceil>best.ceil) best = {i, now, ceil, gap, inc:inc[i]}; });
    const d = devBase(pid), xi = S.players.findIndex(q=>savePid(q.pid)===pid);
    /* already in your XI: judged in his own slot, against no one */
    if(xi>=0){ const now = slotScore(s, xi).both; best = {i:xi, now, ceil:hide ? now : Math.min(20, now + rate[xi]*Math.max(0, s.pa-s.ca)), gap:null, inc:null, xi:true}; }
    rows.push({pid, s, p, age, best, perf:perfScore(p, best.i), dca:d ? d.now[0]-d.then[0] : null});
  });
  rows.sort((a,b)=>(b.best.xi ? 99 : b.best.gap ?? -99) - (a.best.xi ? 99 : a.best.gap ?? -99) || b.best.ceil-a.best.ceil);
  return rows;
}
const ydVerdict = r => { if(r.best.xi) return ['hi', 'In your XI']; const g = r.best.gap; if(g===null) return ['', '']; return g>=.5 ? ['hi', 'Future starter'] : g>=-1 ? ['', 'Could challenge'] : g>=-2.5 ? ['muted', 'Squad depth'] : ['lo', 'Unlikely here']; };
function ydNote(r){
  if(r.s.onLoan) return `On loan at ${esc(clubShort(HB.loan.get(r.pid)))}`;
  if(r.age>=19 && r.p.mins<450) return 'Needs games: loan?';
  if(!r.best.xi && r.best.inc!==null && r.best.now>=r.best.inc-1) return 'Ready to play now';
  return '';
}
function youthDevHTML(){
  if(!HB.sc || !HB.sc.size) return '';
  const hide = hideHidden(), rows = youthDevRows();
  if(!rows.length) return '';
  const anyDev = rows.some(r=>r.dca!==null);
  const squad = r => r.s.onLoan ? 'on loan' : r.s.youth ? 'youth / reserves' : 'first team';
  const cols = [
    {h:'Player', txt:true, f:r=>`${pLink(r.pid, r.p.name)} <small class="muted">${squad(r)}</small>`},
    {h:'Age', f:r=>r.age}, {h:'Positions', txt:true, f:r=>esc(naturalPos(r.s))},
    {h:'Best slot', txt:true, f:r=>`<b>${slotLabel(r.best.i)}</b> <small class="muted">${esc(slotRoles(r.best.i))}</small>`},
    {h:'Now', f:r=>`<b class="${effBand(r.best.now)}">${f1(r.best.now)}</b>`},
    ...(hide ? [] : [{h:'At his potential', f:r=>`<b class="${effBand(r.best.ceil)}">${f1(r.best.ceil)}</b>`}]),
    {h:'Your starter there', f:r=>r.best.xi ? '<small class="muted">him</small>' : r.best.inc===null ? '–' : f1(r.best.inc)},
    {h:'Verdict', txt:true, f:r=>{ const [c, t] = ydVerdict(r); return t ? `<span class="tag ${c}">${t}</span>` : ''; }},
    ...(hide ? [] : [{h:'CA', f:r=>r.s.ca}, {h:'PA', f:r=>`<b>${r.s.pa}</b>`}]),
    ...(anyDev && !hide ? [{h:'CA since', f:r=>r.dca===null ? '–' : `<span class="${r.dca>0 ? 'hi' : r.dca<0 ? 'lo' : 'muted'}">${signed(r.dca, 0)}</span>`}] : []),
    {h:'Determination', f:r=>{ const v = attOf(r.s, 'de'); return `<b class="${v>=15 ? 'hi' : v<=9 ? 'lo' : ''}">${v}</b>`; }},
    {h:'Personality', txt:true, f:r=>`<span class="${persClass(persLabel(r.s))}">${esc(persLabel(r.s) || '–')}</span>`},
    {h:'Mins', f:r=>r.p.mins.toLocaleString('en-GB')},
    {h:'', txt:true, f:r=>{ const n = ydNote(r); return n ? `<small class="muted">${n}</small>` : ''; }},
  ];
  const fs = rows.filter(r=>ydVerdict(r)[1]==='Future starter').length;
  if(!hide) rows.sort((a,b)=>(a.best.xi?1:0)-(b.best.xi?1:0));      // the ones to develop first; those already starting last
  return `<section class="card span12"><div class="sec-h"><span class="lbl">Youth development</span><span class="sub">Your players ${YD.maxAge} or under: who could become a starter in this tactic</span></div>
    <div class="filters"><label class="field"><span>Age</span><select id="ydAge">${[[19,'19 or under'],[21,'21 or under'],[23,'23 or under']].map(([v,l])=>`<option value="${v}"${v===YD.maxAge?' selected':''}>${l}</option>`).join('')}</select></label></div>
    ${tableHTML(cols, rows, {id:'youthdev'})}
    <p class="small">${hide
      ? 'With hidden information off there\'s no potential to project from, so this shows how effective each player is now in his best slot, against your starter there. Determination and personality are the best visible signs of who will develop.'
      : `${fs ? `${fs} could outgrow the player in their best slot. ` : ''}"At his potential" estimates his effectiveness in that slot if he reached his PA: today's effectiveness plus his room to grow times how much effectiveness rises with CA in that slot, measured across every player in the save who knows those positions. "Future starter" means it would beat your current starter there by half a point or more; "Could challenge" within a point. It's a ceiling, not a forecast: minutes, training, Determination and personality decide how much of it he reaches.`}
      ${anyDev ? ' "CA since" is the change from the board\'s earliest snapshot.' : ''}</p></section>`;
}
function wireYouthDev(host){ const s = host.querySelector('#ydAge'); if(s) s.addEventListener('change', ()=>{ YD.maxAge = +s.value; renderTab(); }); }

/* ================= POSITION FIT =================
   The role lists above say what a role asks for. Position fit adds what the position as a whole asks for, using the
   game's own weighting: the game builds a player's current ability (CA) from his attributes, with weights that depend
   on his position. Across the save's players who play only one position, CA follows those weights almost exactly, so
   the board works them out from the save (one set per position) and applies them to any player's attributes. The
   result is the CA his attributes would earn as a natural in that position, divided by 10 to sit on the 1-20 scale.
   With no save read there is nothing to learn the weights from, and role fit stands alone. */
const POS_GROUP = {goa:'gk', dls:'fb', drs:'fb', dce:'dc', wbl:'wb', wbr:'wb', dmc:'dm', mls:'wm', mrs:'wm', mce:'cm', aml:'wf', amr:'wf', amc:'am', ace:'st'};
const POS_GROUP_BACKUP = {wb:'fb', wm:'wf', am:'cm', dm:'cm'};          // used if a position has too few players to learn from
const POSW = {hub:null, w:null};
function posWeights(){
  if(typeof HB==='undefined' || !HB || !HB.sc || !HB.sc.size) return null;
  if(POSW.hub===HB) return POSW.w;
  const n = ATT_KEYS.length, N = n+1, CAP = 3000;
  const groups = [...new Set(Object.values(POS_GROUP))];
  const keyIdx = Object.fromEntries(groups.map(g=>[g, Object.keys(POS_GROUP).filter(k=>POS_GROUP[k]===g).map(k=>POS_KEYS.indexOf(k))]));
  const acc = Object.fromEntries(groups.map(g=>[g, {m:0, all:0, seen:0, XtX:new Float64Array(N*N), Xty:new Float64Array(N), y:0}]));
  /* players who are natural in one position only */
  const pick = [];
  for(const s of HB.sc.values()){
    if(!s.ca || !s.att || !s.pos) continue;
    let g = null, other = false;
    for(const gg of groups){ let best = 0; for(const i of keyIdx[gg]){ const r = s.pos.charCodeAt(i)-96; if(r>best) best = r; }
      if(best>=19 && !g) g = gg; else if(best>=15){ other = true; break; } }
    if(g && !other){ pick.push([s, g]); acc[g].all++; }
  }
  const x = new Float64Array(N); x[n] = 1;
  for(const [s, g] of pick){
    const A = acc[g];
    if((A.seen++) % Math.max(1, Math.ceil(A.all/CAP))) continue;    // an even sample of the biggest positions
    for(let k=0;k<n;k++) x[k] = s.att.charCodeAt(k)-96;
    const y = s.ca; A.m++; A.y += y;
    for(let a=0;a<N;a++){ const xa = x[a]; A.Xty[a] += xa*y; const row = a*N; for(let b=a;b<N;b++) A.XtX[row+b] += xa*x[b]; }
  }
  const solve = A => {
    if(A.m < 120) return null;
    const M = Array.from({length:N}, (_,a)=>{ const r = new Float64Array(N+1); for(let b=0;b<N;b++) r[b] = a<=b ? A.XtX[a*N+b] : A.XtX[b*N+a]; r[N] = A.Xty[a]; return r; });
    for(let a=0;a<n;a++) M[a][a] += 1e-3*A.m;                         // a touch of ridge: some attributes barely vary
    for(let c=0;c<N;c++){
      let p = c; for(let r=c+1;r<N;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if(Math.abs(d)<1e-12) continue;
      for(let k=c;k<=N;k++) M[c][k] /= d;
      for(let r=0;r<N;r++){ if(r===c) continue; const f = M[r][c]; if(!f) continue; for(let k=c;k<=N;k++) M[r][k] -= f*M[c][k]; }
    }
    /* keep the attributes the position values; refit the constant so the average player still lands on his CA */
    const w = Array.from({length:n}, (_,k)=>Math.max(0, M[k][N]));
    const mx = Array.from({length:n}, (_,k)=>A.XtX[k*N+n]/A.m);
    const c = A.y/A.m - w.reduce((t,v,k)=>t + v*mx[k], 0);
    const idx = [], ww = []; w.forEach((v,k)=>{ if(v>0.02){ idx.push(k); ww.push(v); } });
    return {idx, w:ww, c, n:A.m};
  };
  const out = {};
  groups.forEach(g=>{ out[g] = solve(acc[g]); });
  groups.forEach(g=>{ if(!out[g] && POS_GROUP_BACKUP[g]) out[g] = out[POS_GROUP_BACKUP[g]]; });
  POSW.hub = HB; POSW.w = out; return out;
}
const posModel = code => { const W = posWeights(); return W ? W[POS_GROUP[famKey(code)]] || null : null; };
/* position fit for compact attributes (one letter per attribute) and for attribute objects */
function posFitStr(att, code){
  const g = posModel(code); if(!g) return null;
  let v = g.c; for(let j=0;j<g.idx.length;j++) v += g.w[j]*(att.charCodeAt(g.idx[j])-96);
  return clamp(v/10, 1, 20);
}
function posFitObj(att, code){
  const g = posModel(code); if(!g) return null;
  let v = g.c; for(let j=0;j<g.idx.length;j++) v += g.w[j]*(att[ATT_KEYS[g.idx[j]]] || 0);
  return clamp(v/10, 1, 20);
}
/* the attributes the position values most, for showing beside the role's */
function posTopAtts(code, k=6){
  const g = posModel(code); if(!g) return [];
  return g.idx.map((a,j)=>[ATT_KEYS[a], g.w[j]]).filter(([a])=>a!=='lf' && a!=='ri').sort((a,b)=>b[1]-a[1]).slice(0,k).map(([a])=>a);
}
/* role fit and position fit count equally; how well he knows the position scales the result */
const blendFit = (role, pos) => pos===null ? role : (role + pos)/2;

/* ---- Team tab: recommended squad planner ----
   Builds a first choice, a backup and a development option for every position of the tactic on the board, using each
   player once. Only positions a player can realistically play count (position rating 13+ for both the in- and
   out-of-possession position). The best players are placed first, each in his own best position, so a star isn't moved
   to make room for someone else. Each position then gets a verdict and, where it needs one, scouted players who would
   improve it. */
const PLAN_MIN_FAM = 13;
function planScore(s, i){
  const r = slotScore(s, i);
  return Math.min(r.ip.fam, r.oop.fam) >= PLAN_MIN_FAM ? r.both : null;
}
function planFill(players, slots, used){
  /* players: [{pid, s, sc:[score per slot or null]}]; best player first, each into his best free slot */
  const out = new Map();
  const ranked = players.filter(x=>!used.has(x.pid)).map(x=>({x, top:Math.max(...slots.map(i=>x.sc[i] ?? -1))})).filter(r=>r.top>=0).sort((a,b)=>b.top-a.top);
  ranked.forEach(({x})=>{
    let best = null;
    slots.forEach(i=>{ if(out.has(i) || x.sc[i]===null) return; if(!best || x.sc[i]>best.v) best = {i, v:x.sc[i]}; });
    if(best){ out.set(best.i, {x, v:best.v}); used.add(x.pid); }
  });
  return out;
}
function plannerHTML(){
  const club = HB.club;
  const mine = [...HB.sc.entries()].filter(([pid])=>{ const p = HB.pl.get(pid); return p && p.club===club; });
  if(!mine.length) return '';
  const slots = S.players.map((_,i)=>i);
  const players = mine.map(([pid, s])=>({pid, s, p:HB.pl.get(pid), age:ageOf(s), sc:slots.map(i=>planScore(s, i))}));
  const used = new Set();
  const first = planFill(players.filter(x=>!x.s.youth && !x.s.onLoan), slots, used);
  /* a first-choice slot nobody senior can fill: try the youth and loaned-out players before calling it empty */
  planFill(players, slots.filter(i=>!first.has(i)), used).forEach((v,i)=>first.set(i, v));
  const second = planFill(players.filter(x=>!x.s.onLoan), slots, used);
  const young = planFill(players.filter(x=>x.age!==null ? x.age<=21 : x.s.youth), slots, used);
  /* where the backup is now the better player there, he starts */
  slots.forEach(i=>{ const a = first.get(i), b = second.get(i); if(a && b && b.v>a.v){ first.set(i, b); second.set(i, a); } });
  const starters = [...first.values()].map(v=>v.v);
  const xiAvg = starters.length ? starters.reduce((a,v)=>a+v, 0)/starters.length : 0;

  /* scouted players at other clubs, for the positions that need help; priced no higher than 1.5 times your dearest player */
  const vals = players.filter(x=>valueOk(x.s)).map(x=>x.s.value), cap = vals.length ? Math.max(...vals)*1.5 : 0;
  const pool = [...HB.sc.entries()].filter(([pid, s])=>{ const p = HB.pl.get(pid); return p && p.club!==club && p.club>=0 && sexOk(pid) && !s.youth && HB.activeW.has(p.club)===HB.activeW.has(club); })
    .map(([pid, s])=>({pid, s, p:HB.pl.get(pid), age:ageOf(s)})).filter(x=>(x.age===null || x.age<=29) && (!cap || !valueOk(x.s) || x.s.value<=cap));
  const rows = slots.map(i=>{
    const a = first.get(i), b = second.get(i), c = young.get(i), flags = [];
    if(!a) flags.push(['lo', 'Sign a starter']);
    else {
      if(a.v < xiAvg - 1.5) flags.push(['lo', 'Upgrade the starter']);
      if(!b) flags.push(['lo', 'No cover']);
      else if(b.v < a.v - 3) flags.push(['', 'Cover is weak']);
      if(a.x.age!==null && a.x.age>=31) flags.push(['', `Starter is ${a.x.age}: plan a successor`]);
    }
    if(!flags.length) flags.push(['hi', 'Covered']);
    let targets = [];
    if(flags.some(f=>f[0]==='lo' || /weak/i.test(f[1]))){
      const bar = !a ? 0 : flags.some(f=>/Upgrade/.test(f[1])) ? a.v + .5 : b ? b.v + 1 : a.v - 2;
      const coverOnly = !flags.some(f=>f[0]==='lo'), price = t => valueOk(t.x.s) ? t.x.s.value : Infinity;
      /* a starter: the best available; cover: the cheapest who is good enough */
      targets = pool.map(x=>({x, v:planScore(x.s, i)})).filter(t=>t.v!==null && t.v>=bar).sort((p,q)=>coverOnly ? price(p)-price(q) || q.v-p.v : q.v-p.v).slice(0, 3);
    }
    return {i, a, b, c, flags, targets};
  });
  const cell = (e, cls='') => e ? `<td class="txt dc${cls}">${pLink(e.x.pid, e.x.p.name)} <b class="${effBand(e.v)}">${f1(e.v)}</b>${e.x.age!==null ? `<small class="muted"> ${e.x.age}</small>` : ''}${e.x.s.onLoan ? ' <small class="muted">on loan</small>' : ''}</td>` : '<td class="txt muted">–</td>';
  const tcell = r => r.targets.length ? `<td class="txt">${r.targets.map(t=>`${pLink(t.x.pid, t.x.p.name)} <b class="${effBand(t.v)}">${f1(t.v)}</b> <small class="muted">${esc(clubShort(t.x.p.club))}${t.x.age!==null ? ', '+t.x.age : ''}${valueOk(t.x.s) ? ', '+fmtValue(t.x.s) : ''}</small>`).join('<br>')}</td>`
    : `<td class="txt muted">${r.flags.some(f=>f[0]==='lo' || /weak/i.test(f[1])) ? 'No scouted player is better yet' : ''}</td>`;
  const body = rows.map(r=>`<tr><th scope="row" class="txt"><b>${slotLabel(r.i)}</b><small>${esc(slotRoles(r.i))}</small></th>${cell(r.a)}${cell(r.b)}${cell(r.c)}
    <td class="txt">${r.flags.map(([c, t])=>`<span class="tag${c ? ' '+c : ''}">${esc(t)}</span>`).join(' ')}</td>${tcell(r)}</tr>`).join('');
  const inPlan = new Set([first, second, young].flatMap(m=>[...m.values()].map(v=>v.x.pid)));
  const spare = players.filter(x=>!inPlan.has(x.pid) && !x.s.youth).map(x=>{ const top = Math.max(...x.sc.map(v=>v ?? -1)); return {x, top, i:x.sc.indexOf(top)}; })
    .sort((p,q)=>q.top-p.top);
  const counts = {cov:rows.filter(r=>r.flags[0][1]==='Covered').length, need:rows.filter(r=>r.flags.some(f=>f[0]==='lo')).length};
  const tac = S.save && S.save.tactics[S.save.pick] ? S.save.tactics[S.save.pick].name : 'the tactic on the board';
  return `<section class="card span12" id="planSec"><div class="sec-h"><span class="lbl">Recommended squad planner</span><span class="sub">${esc(tac)} · ${counts.cov} of ${rows.length} positions covered${counts.need ? ` · ${counts.need} need${counts.need===1 ? 's' : ''} a signing or a move` : ''}</span></div>
    <div class="tblwrap"><table class="st depth plan"><thead><tr><th scope="col" class="txt"><span class="th">Position</span></th><th scope="col" class="txt"><span class="th">First choice</span></th><th scope="col" class="txt"><span class="th">Backup</span></th><th scope="col" class="txt"><span class="th">Development</span></th><th scope="col" class="txt"><span class="th">Verdict</span></th><th scope="col" class="txt"><span class="th">Scouted players who would help</span></th></tr></thead><tbody>${body}</tbody></table></div>
    ${spare.length ? `<p class="small"><b>Not needed in this plan:</b> ${spare.map(r=>`${pLink(r.x.pid, r.x.p.name)}${r.x.age!==null ? ` (${r.x.age}` : ' ('}${r.top>=0 ? `${r.x.age!==null ? ', ' : ''}best at ${slotLabel(r.i)} ${f1(r.top)}` : `${r.x.age!==null ? ', ' : ''}no realistic position`})`).join(' · ')}. Candidates to loan out or sell.</p>` : ''}
    <p class="small">Each player appears once. The best players are placed first, in their own best position, then the next best, so nobody is moved out of position to fit someone else in. Only positions a player can realistically play count: a position rating of ${PLAN_MIN_FAM} or more for both the in- and out-of-possession position. Development is the best player aged 21 or under left for each position. "Upgrade the starter" means the first choice is 1.5 or more below the XI's average (${f1(xiAvg)}). Scouted players are ones your scouts have reports on, aged 29 or under, valued at no more than ${cap ? fmtMoney(cap) : '1.5 times your dearest player'} (1.5 times your dearest player), who would beat the current option: the best of them for a starter, the cheapest good enough for cover. The number after a name is the age.</p></section>`;
}

/* ================= STATE ================= */
function fromPreset(name){
  const pr = PRESETS[name];
  const codes = SHAPES[pr.ipShape];
  const players = codes.map(c=>({name:'', pid:'', pi:{}, ip_at:c, ip:pr.ip[c], run:(pr.runs[c]||[''])[0], target:(pr.runs[c]||['',''])[1], oop_at:'', oop:''}));
  const gi = players.findIndex(p=>p.ip_at==='GK');
  const oc = matchCodes(players.map(p=>GRID[p.ip_at]), SHAPES[pr.oopShape], gi);
  players.forEach((p,i)=>{ p.oop_at = oc[i]; p.oop = pr.oop[oc[i]]; });
  return {players, ins:Object.assign({}, NEUTRAL, pr.ins)};
}
function applyPreset(name){
  const old = S.players ? S.players.map(p=>({name:p.name, pid:p.pid, spid:p.spid||0, xy:GRID[p.ip_at], gk:p.ip_at==='GK'})) : [];
  Object.assign(S, fromPreset(name));
  if(old.length){
    /* Keep each player in the nearest position of the new shape */
    const nc = matchCodes(old.map(o=>o.xy), S.players.map(p=>p.ip_at), old.findIndex(o=>o.gk));
    nc.forEach((c,k)=>{ const p = S.players.find(q=>q.ip_at===c); p.name = old[k].name; p.pid = old[k].pid; p.spid = old[k].spid; });
  }
  S.preset = name; S.sel = null;
  S.ball = {ip:Object.assign({}, BALL_AT.ip[1]), oop:Object.assign({}, BALL_AT.oop[S.ins.loe])};
  renderAll();
}
function fixRoles(){
  const ic = ipCodes(), oc = oopCodes();
  S.players.forEach(p=>{
    const gi = groupOf(ic, p.ip_at), go = groupOf(oc, p.oop_at);
    if(!IP_POOL[gi].includes(p.ip)) p.ip = IP_DEF[gi];
    if(!OOP_POOL[go].includes(p.oop)) p.oop = OOP_DEF[go];
    if(!BOX_GROUPS.includes(gi)){ p.run = ''; p.target = ''; }
  });
}
function changeShape(phase, name){
  if(!SHAPES[name]) return;
  const gi = gkIndex();
  const nc = matchCodes(S.players.map(p=>GRID[p.ip_at]), SHAPES[name], gi);
  S.players.forEach((p,i)=>{ if(phase==='ip') p.ip_at = nc[i]; else p.oop_at = nc[i]; });
  fixRoles(); S.preset = null; renderAll();
}
function changed(keepPreset){ if(!keepPreset) S.preset = null; renderAll(); }
function renderAll(){ applyPrefs(); renderControls(); renderSquad(); renderInspector(); renderPitch(); renderReadouts(); renderBall(); renderSeason(); save(); }

const KEY = 'half-space-v3';
function save(){
  try{ localStorage.setItem(KEY, JSON.stringify({players:S.players, ins:S.ins, tweaks:S.tweaks, preset:S.preset, view:S.view, insTab:S.insTab,
    ball:S.ball, opp:S.opp, team:S.team, piOpen:S.piOpen, tab:S.tab, insv:2})); }catch(e){}
}
const okPt = b => b && typeof b.x==='number' && typeof b.y==='number' && b.x>=0 && b.x<=1 && b.y>=0 && b.y<=1;
function load(){
  try{
    const d = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('half-space-v2')); if(!d || !Array.isArray(d.players) || d.players.length!==11) return null;
    const ic = d.players.map(p=>p.ip_at), oc = d.players.map(p=>p.oop_at);
    for(const codes of [ic, oc]) if(new Set(codes).size!==11 || codes.some(c=>!GRID[c]) || codes.filter(c=>c==='GK').length!==1) return null;
    for(const p of d.players){
      if((p.ip_at==='GK')!==(p.oop_at==='GK')) return null;
      if(!IP_POOL[groupOf(ic,p.ip_at)].includes(p.ip) || !OOP_POOL[groupOf(oc,p.oop_at)].includes(p.oop)) return null;
      p.name = typeof p.name==='string' ? p.name.slice(0,20) : '';
      p.pid = typeof p.pid==='string' ? p.pid.slice(0,120) : '';
      p.spid = Number.isInteger(p.spid) && p.spid>0 ? p.spid : 0;
      p.run = RUNS.includes(p.run) ? p.run : ''; p.target = TARGETS.includes(p.target) ? p.target : '';
      const pi = {};
      PI_ALL.forEach(def=>{ const v = p.pi && p.pi[def.k]; if(Number.isInteger(v) && v>=0 && v<def.o.length) pi[def.k] = v; });
      if(p.pi && typeof p.pi.mtt==='string' && GRID[p.pi.mtt]) pi.mtt = p.pi.mtt;
      p.pi = pi;
    }
    const ins = Object.assign({}, NEUTRAL);
    /* before v16, Defensive Line Behaviour and Tackling had two options; they now have FM27's three */
    if(d.ins && d.insv!==2) ['dlb','tack'].forEach(k=>{ if(d.ins[k]===0 || d.ins[k]===1) d.ins[k] += 1; });
    if(d.ins && Number.isInteger(d.ins.runs) && d.ins.ovl===undefined) d.ins.ovl = d.ins.runs;   // Supporting Runs became Overlap and Underlap
    ALL_INS.forEach(def=>{ const v = d.ins && d.ins[def.k]; if(Number.isInteger(v) && v>=0 && v<def.o.length) ins[def.k] = v; });
    const tweaks = {}; TWEAKS.forEach(t=>{ tweaks[t.k] = !!(d.tweaks && d.tweaks[t.k]); });
    const o = d.opp || {};
    const opp = {on: o.on!==undefined ? !!o.on : true, shape: SHAPES[o.shape] ? o.shape : DEFAULT_OPP.shape,
      block: [0,1,2].includes(o.block) ? o.block : 1, show:Object.fromEntries(SHOW.map(([k])=>[k, o.show && k in o.show ? !!o.show[k] : DEFAULT_OPP.show[k]]))};
    const ball = {ip: d.ball && okPt(d.ball.ip) ? d.ball.ip : Object.assign({}, BALL_AT.ip[1]), oop: d.ball && okPt(d.ball.oop) ? d.ball.oop : Object.assign({}, BALL_AT.oop[ins.loe])};
    return {players:d.players, ins, tweaks, preset: PRESETS[d.preset] ? d.preset : null, ball, opp, team: Number.isInteger(d.team) ? d.team : 0, piOpen:!!d.piOpen,
      view:['ip','oop','both','combined'].includes(d.view) ? d.view : 'ip', insTab: d.insTab==='oop' ? 'oop' : 'ip', tab:['tactics','team','hub','scout'].includes(d.tab) ? d.tab : 'tactics'};
  }catch(e){ return null; }
}
function loadSquad(){
  try{ const d = JSON.parse(localStorage.getItem(SQUAD_KEY)); if(validCompact(d)) return decodeSquad(d); }catch(e){}
  return null;
}
const DEFAULT_OPP = {on:true, shape:'4-2-3-1 DM AM Wide', block:1, show:{lanes:true, free:true, zones:false}};

function tacticText(){
  const val = d => d.o[S.ins[d.k]];
  let t = `In Possession Formation: ${shapeName(ipCodes())}\nOut of Possession Formation: ${shapeName(oopCodes())}\nMentality: ${val(MENT)}\n\n`;
  S.players.forEach((p,i)=>{
    const nm = fullName(i);
    t += `${(lab(p.ip_at)+' > '+lab(p.oop_at)).padEnd(12)}${nm ? nm+': ' : ''}${IP[p.ip].name}  |  ${OOP[p.oop].name}`;
    if(p.run || p.target) t += `  [box: ${[p.run?RUN_NAME[p.run]:'', p.target?TARGET_NAME[p.target]:''].filter(Boolean).join(', ')}]`;
    const set = PI_ALL.filter(d=>piv(p,d.k)!==d.n).map(d=>`${d.name}: ${d.o[piv(p,d.k)]}${d.k==='mtg' && piv(p,'mtg')===2 && p.pi.mtt ? ` (their ${lab(p.pi.mtt)})` : ''}`);
    if(set.length) t += `\n${' '.repeat(12)}PIs: ${set.join('; ')}`;
    t += '\n';
  });
  const changedList = defs => defs.filter(d=>d.k && S.ins[d.k]!==d.n).map(d=>`  ${d.name}: ${val(d)}`).join('\n') || '  (all standard)';
  t += `\nIn Possession instructions\n${changedList(INS.ip)}\nOut of Possession instructions\n${changedList(INS.oop)}\n`;
  const tw = TWEAKS.filter(x=>S.tweaks[x.k]).map(x=>x.name);
  if(tw.length) t += `Tactical Tweaks: ${tw.join(', ')}\n`;
  return t;
}
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(()=>t.classList.remove('show'), 1800); }

function init(){
  S = {view:'ip', sel:null, insTab:'ip', tweaks:Object.fromEntries(TWEAKS.map(t=>[t.k,false])), preset:null, players:null,
    opp:JSON.parse(JSON.stringify(DEFAULT_OPP)), team:0, piOpen:false, squad:null};
  S.squad = loadSquad() || decodeSquad(DEFAULT_SQUAD);
  S.save = loadSaveStore();
  const saved = load();
  if(saved){ Object.assign(S, saved); }
  else {
    Object.assign(S, fromPreset(DEFAULT_PRESET)); S.preset = DEFAULT_PRESET;
    S.ball = {ip:Object.assign({}, BALL_AT.ip[1]), oop:Object.assign({}, BALL_AT.oop[S.ins.loe])};
  }
  if(S.team >= S.squad.teams.length) S.team = 0;
  if(!saved || (!S.players.some(p=>p.pid) && !S.players.some(p=>p.name))) pickBest();
  S.P1 = makePitch($('#pitchA'));
  S.P2 = makePitch($('#pitchB'));
  $('#ipForm').addEventListener('change', e=>changeShape('ip', e.target.value));
  $('#oopForm').addEventListener('change', e=>changeShape('oop', e.target.value));
  $('#oppShape').addEventListener('change', e=>{ S.opp.shape = e.target.value; changed(true); });
  $('#oppOn').addEventListener('click', ()=>{ S.opp.on = !S.opp.on; changed(true); });
  $('#teamSel').addEventListener('change', e=>{ S.team = +e.target.value; renderSquad(); renderInspector(); save(); });
  $('#bestBtn').addEventListener('click', ()=>{ if(pickBest()){ changed(true); toast(`Best XI picked from the ${S.squad.teams[S.team].name.toLowerCase()}`); } });
  const sec = $('#squadSec');
  ['dragenter','dragover'].forEach(t=>sec.addEventListener(t, e=>{ e.preventDefault(); sec.classList.add('dropping'); }));
  ['dragleave','drop'].forEach(t=>sec.addEventListener(t, e=>{ e.preventDefault(); sec.classList.remove('dropping'); }));
  sec.addEventListener('drop', e=>{ const f = e.dataTransfer.files[0]; if(f) importFile(f); });
  $('#saveIn').addEventListener('change', e=>{ const f = e.target.files[0]; e.target.value = ''; if(f) loadSave(f); });
  $('#svPick').addEventListener('change', e=>applySaveTactic(+e.target.value));
  const ss = $('#saveSec');
  ['dragenter','dragover'].forEach(t=>ss.addEventListener(t, e=>{ e.preventDefault(); ss.classList.add('dropping'); }));
  ['dragleave','drop'].forEach(t=>ss.addEventListener(t, e=>{ e.preventDefault(); ss.classList.remove('dropping'); }));
  ss.addEventListener('drop', e=>{ const f = e.dataTransfer.files[0]; if(f) loadSave(f); });
  document.querySelectorAll('#mainTabs button').forEach(b=>b.addEventListener('click',()=>{ S.tab = b.dataset.tab; renderTab(); save(); window.scrollTo(0,0); }));
  hubRestore().then(h=>{ if(h && !HB){ HB = buildHub(h); renderTab(); } cloudCheck(); });
  document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{
    S.view = b.dataset.view;
    if(S.view==='ip' || S.view==='oop') S.insTab = S.view;
    renderControls(); renderPitch(); renderBall(); save();
  }));
  $('#copyBtn').addEventListener('click',()=>{
    const txt = tacticText();
    const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); let ok=false; try{ ok = document.execCommand('copy'); }catch(err){} ta.remove(); toast(ok ? 'Tactic copied' : 'Copy is blocked here'); };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(()=>toast('Tactic copied')).catch(fallback);
    else fallback();
  });
  $('#resetBtn').addEventListener('click',()=>{
    S.tweaks = Object.fromEntries(TWEAKS.map(t=>[t.k,false]));
    S.opp = JSON.parse(JSON.stringify(DEFAULT_OPP));
    S.players = null; applyPreset(DEFAULT_PRESET);
    if(pickBest()) renderAll();
    toast('Reset to High Press');
  });
  wirePrefs();
  renderSaveSec();
  renderAll();
  renderTab();
  wireDock();
}
init();

