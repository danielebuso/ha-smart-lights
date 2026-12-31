var T=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"),Ve=(s,e,t)=>`<label class="field grow"><span>${s}</span><input autocomplete="off" spellcheck="false" data-key="${e}" value="${T(t)}"></label>`;function ee(s,e,t,n){return`<label class="field grow"><span>${s}</span><select class="cursor-interaction" data-key="${e}">${Object.entries(t).map(([i,a])=>`<option value="${T(i)}" ${i===n?"selected":""}>${T(a)}</option>`).join("")}</select></label>`}var Oe=(s,e,t,n="")=>`<label class="switchRow cursor-interaction"><span>${s}${n?"<small>"+n+"</small>":""}</span><input class="cursor-interaction" type="checkbox" role="switch" data-key="${e}" ${t?"checked":""}></label>`,H=(s,e,t="",n="")=>`<button type="button" class="cursor-interaction ${t}" data-a="${s}" ${n}>${e}</button>`;function rn(s,e,t,n){let i=e?{...e}:{name:(t==="zigbee"?"Zigbee":"HA")+" · "+n("buttonNumber",{number:s+1}),entity:"",event:"",action:"toggle"};return e?.hold&&(i.hold={...e.hold}),{kind:"event",n:s,edit:!!e,control:i,error:"",custom:!1}}function Zt(s,e,t){let n=s.control;s.error="",e==="useDim"?t?n.hold={up:"",down:"",stop:""}:delete n.hold:e==="entity"?n.entity!==t&&(n.entity=t,n.event="",delete n.hold):e.startsWith("hold.")?n.hold[e.slice(5)]=t:n[e]=t}function xi(s,e,t,n){let i=s.control,a="controls."+s.n+".",o=s.custom||i.entity&&!(i.entity in e),l={"":n("chooseEntity"),...e,custom:n("enterEntity")},d=ee(n("eventEntity"),"choose."+a+"entity",l,o?"custom":i.entity),f=t[i.entity]?.attributes?.event_types,u=Array.isArray(f)?f:[],h=Object.fromEntries(u.map(b=>[b,b]));function m(b,x,g){if(!u.length)return Ve(n(b),a+x,g);let y={"":n("select"),...h};return g&&(y[g]=g),ee(n(b),a+x,y,g)}return Ve(n("controlName"),a+"name",i.name)+d+(o?Ve(n("entityId"),a+"entity",i.entity):"")+m("buttonEvent","event",i.event)+ee(n("action"),a+"action",{toggle:n("toggle"),on:n("on"),off:n("off")},i.action)+Oe(n("dimButton"),"useDim",!!i.hold)+(i.hold?m("increase","hold.up",i.hold.up)+m("decrease","hold.down",i.hold.down)+m("release","hold.stop",i.hold.stop):"")+"<small>"+T(n("eventHelp"))+"</small>"}var es=Symbol.for("yaml.alias"),ts=Symbol.for("yaml.document"),le=Symbol.for("yaml.map"),ln=Symbol.for("yaml.pair"),ne=Symbol.for("yaml.scalar"),Me=Symbol.for("yaml.seq"),Z=Symbol.for("yaml.node.type"),ce=s=>!!s&&typeof s=="object"&&s[Z]===es,fe=s=>!!s&&typeof s=="object"&&s[Z]===ts,de=s=>!!s&&typeof s=="object"&&s[Z]===le,B=s=>!!s&&typeof s=="object"&&s[Z]===ln,D=s=>!!s&&typeof s=="object"&&s[Z]===ne,ue=s=>!!s&&typeof s=="object"&&s[Z]===Me;function F(s){if(s&&typeof s=="object")switch(s[Z]){case le:case Me:return!0}return!1}function j(s){if(s&&typeof s=="object")switch(s[Z]){case es:case le:case ne:case Me:return!0}return!1}var ss=s=>(D(s)||F(s))&&!!s.anchor;var te=Symbol("break visit"),Si=Symbol("skip children"),ye=Symbol("remove node");function we(s,e){let t=Ai(e);fe(s)?Ze(null,s.contents,t,Object.freeze([s]))===ye&&(s.contents=null):Ze(null,s,t,Object.freeze([]))}we.BREAK=te;we.SKIP=Si;we.REMOVE=ye;function Ze(s,e,t,n){let i=Ni(s,e,t,n);if(j(i)||B(i))return Li(s,n,i),Ze(s,i,t,n);if(typeof i!="symbol"){if(F(e)){n=Object.freeze(n.concat(e));for(let a=0;a<e.items.length;++a){let o=Ze(a,e.items[a],t,n);if(typeof o=="number")a=o-1;else{if(o===te)return te;o===ye&&(e.items.splice(a,1),a-=1)}}}else if(B(e)){n=Object.freeze(n.concat(e));let a=Ze("key",e.key,t,n);if(a===te)return te;a===ye&&(e.key=null);let o=Ze("value",e.value,t,n);if(o===te)return te;o===ye&&(e.value=null)}}return i}async function ns(s,e){let t=Ai(e);fe(s)?await et(null,s.contents,t,Object.freeze([s]))===ye&&(s.contents=null):await et(null,s,t,Object.freeze([]))}ns.BREAK=te;ns.SKIP=Si;ns.REMOVE=ye;async function et(s,e,t,n){let i=await Ni(s,e,t,n);if(j(i)||B(i))return Li(s,n,i),et(s,i,t,n);if(typeof i!="symbol"){if(F(e)){n=Object.freeze(n.concat(e));for(let a=0;a<e.items.length;++a){let o=await et(a,e.items[a],t,n);if(typeof o=="number")a=o-1;else{if(o===te)return te;o===ye&&(e.items.splice(a,1),a-=1)}}}else if(B(e)){n=Object.freeze(n.concat(e));let a=await et("key",e.key,t,n);if(a===te)return te;a===ye&&(e.key=null);let o=await et("value",e.value,t,n);if(o===te)return te;o===ye&&(e.value=null)}}return i}function Ai(s){return typeof s=="object"&&(s.Collection||s.Node||s.Value)?Object.assign({Alias:s.Node,Map:s.Node,Scalar:s.Node,Seq:s.Node},s.Value&&{Map:s.Value,Scalar:s.Value,Seq:s.Value},s.Collection&&{Map:s.Collection,Seq:s.Collection},s):s}function Ni(s,e,t,n){if(typeof t=="function")return t(s,e,n);if(de(e))return t.Map?.(s,e,n);if(ue(e))return t.Seq?.(s,e,n);if(B(e))return t.Pair?.(s,e,n);if(D(e))return t.Scalar?.(s,e,n);if(ce(e))return t.Alias?.(s,e,n)}function Li(s,e,t){let n=e[e.length-1];if(F(n))n.items[s]=t;else if(B(n))s==="key"?n.key=t:n.value=t;else if(fe(n))n.contents=t;else{let i=ce(n)?"alias":"scalar";throw new Error(`Cannot replace node with ${i} parent`)}}var io={"!":"%21",",":"%2C","[":"%5B","]":"%5D","{":"%7B","}":"%7D"},ao=s=>s.replace(/[!,[\]{}]/g,e=>io[e]),ve=class s{constructor(e,t){this.docStart=null,this.docEnd=!1,this.yaml=Object.assign({},s.defaultYaml,e),this.tags=Object.assign({},s.defaultTags,t)}clone(){let e=new s(this.yaml,this.tags);return e.docStart=this.docStart,e}atDocument(){let e=new s(this.yaml,this.tags);switch(this.yaml.version){case"1.1":this.atNextDocument=!0;break;case"1.2":this.atNextDocument=!1,this.yaml={explicit:s.defaultYaml.explicit,version:"1.2"},this.tags=Object.assign({},s.defaultTags);break}return e}add(e,t){this.atNextDocument&&(this.yaml={explicit:s.defaultYaml.explicit,version:"1.1"},this.tags=Object.assign({},s.defaultTags),this.atNextDocument=!1);let n=e.trim().split(/[ \t]+/),i=n.shift();switch(i){case"%TAG":{if(n.length!==2&&(t(0,"%TAG directive should contain exactly two parts"),n.length<2))return!1;let[a,o]=n;return this.tags[a]=o,!0}case"%YAML":{if(this.yaml.explicit=!0,n.length!==1)return t(0,"%YAML directive should contain exactly one part"),!1;let[a]=n;if(a==="1.1"||a==="1.2")return this.yaml.version=a,!0;{let o=/^\d+\.\d+$/.test(a);return t(6,`Unsupported YAML version ${a}`,o),!1}}default:return t(0,`Unknown directive ${i}`,!0),!1}}tagName(e,t){if(e==="!")return"!";if(e[0]!=="!")return t(`Not a valid tag: ${e}`),null;if(e[1]==="<"){let o=e.slice(2,-1);return o==="!"||o==="!!"?(t(`Verbatim tags aren't resolved, so ${e} is invalid.`),null):(e[e.length-1]!==">"&&t("Verbatim tags must end with a >"),o)}let[,n,i]=e.match(/^(.*!)([^!]*)$/s);i||t(`The ${e} tag has no suffix`);let a=this.tags[n];if(a)try{return a+decodeURIComponent(i)}catch(o){return t(String(o)),null}return n==="!"?e:(t(`Could not resolve tag: ${e}`),null)}tagString(e){for(let[t,n]of Object.entries(this.tags))if(e.startsWith(n))return t+ao(e.substring(n.length));return e[0]==="!"?e:`!<${e}>`}toString(e){let t=this.yaml.explicit?[`%YAML ${this.yaml.version||"1.2"}`]:[],n=Object.entries(this.tags),i;if(e&&n.length>0&&j(e.contents)){let a={};we(e.contents,(o,l)=>{j(l)&&l.tag&&(a[l.tag]=!0)}),i=Object.keys(a)}else i=[];for(let[a,o]of n)a==="!!"&&o==="tag:yaml.org,2002:"||(!e||i.some(l=>l.startsWith(o)))&&t.push(`%TAG ${a} ${o}`);return t.join(`
`)}};ve.defaultYaml={explicit:!1,version:"1.2"};ve.defaultTags={"!!":"tag:yaml.org,2002:"};function is(s){if(/[\x00-\x19\s,[\]{}]/.test(s)){let t=`Anchor must not contain whitespace or control characters: ${JSON.stringify(s)}`;throw new Error(t)}return!0}function cn(s){let e=new Set;return we(s,{Value(t,n){n.anchor&&e.add(n.anchor)}}),e}function fn(s,e){for(let t=1;;++t){let n=`${s}${t}`;if(!e.has(n))return n}}function Ei(s,e){let t=[],n=new Map,i=null;return{onAnchor:a=>{t.push(a),i??(i=cn(s));let o=fn(e,i);return i.add(o),o},setAnchors:()=>{for(let a of t){let o=n.get(a);if(typeof o=="object"&&o.anchor&&(D(o.node)||F(o.node)))o.node.anchor=o.anchor;else{let l=new Error("Failed to resolve repeated object (this should not happen)");throw l.source=a,l}}},sourceObjects:n}}function De(s,e,t,n){if(n&&typeof n=="object")if(Array.isArray(n))for(let i=0,a=n.length;i<a;++i){let o=n[i],l=De(s,n,String(i),o);l===void 0?delete n[i]:l!==o&&(n[i]=l)}else if(n instanceof Map)for(let i of Array.from(n.keys())){let a=n.get(i),o=De(s,n,i,a);o===void 0?n.delete(i):o!==a&&n.set(i,o)}else if(n instanceof Set)for(let i of Array.from(n)){let a=De(s,n,i,i);a===void 0?n.delete(i):a!==i&&(n.delete(i),n.add(a))}else for(let[i,a]of Object.entries(n)){let o=De(s,n,i,a);o===void 0?delete n[i]:o!==a&&(n[i]=o)}return s.call(e,t,n)}function G(s,e,t){if(Array.isArray(s))return s.map((n,i)=>G(n,String(i),t));if(s&&typeof s.toJSON=="function"){if(!t||!ss(s))return s.toJSON(e,t);let n={aliasCount:0,count:1,res:void 0};t.anchors.set(s,n),t.onCreate=a=>{n.res=a,delete t.onCreate};let i=s.toJSON(e,t);return t.onCreate&&t.onCreate(i),i}return typeof s=="bigint"&&!t?.keep?Number(s):s}var Be=class{constructor(e){Object.defineProperty(this,Z,{value:e})}clone(){let e=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return this.range&&(e.range=this.range.slice()),e}toJS(e,{mapAsMap:t,maxAliasCount:n,onAnchor:i,reviver:a}={}){if(!fe(e))throw new TypeError("A document argument is required");let o={anchors:new Map,doc:e,keep:!0,mapAsMap:t===!0,mapKeyWarned:!1,maxAliasCount:typeof n=="number"?n:100},l=G(this,"",o);if(typeof i=="function")for(let{count:d,res:f}of o.anchors.values())i(f,d);return typeof a=="function"?De(a,{"":l},"",l):l}};var $e=class extends Be{constructor(e){super(es),this.source=e,Object.defineProperty(this,"tag",{set(){throw new Error("Alias nodes cannot have tags")}})}resolve(e,t){if(t?.maxAliasCount===0)throw new ReferenceError("Alias resolution is disabled");let n;t?.aliasResolveCache?n=t.aliasResolveCache:(n=[],we(e,{Node:(a,o)=>{(ce(o)||ss(o))&&n.push(o)}}),t&&(t.aliasResolveCache=n));let i;for(let a of n){if(a===this)break;a.anchor===this.source&&(i=a)}return i}toJSON(e,t){if(!t)return{source:this.source};let{anchors:n,doc:i,maxAliasCount:a}=t,o=this.resolve(i,t);if(!o){let d=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new ReferenceError(d)}let l=n.get(o);if(l||(G(o,null,t),l=n.get(o)),l?.res===void 0){let d="This should not happen: Alias anchor was not resolved?";throw new ReferenceError(d)}if(a>=0&&(l.count+=1,l.aliasCount===0&&(l.aliasCount=as(i,o,n)),l.count*l.aliasCount>a)){let d="Excessive alias count indicates a resource exhaustion attack";throw new ReferenceError(d)}return l.res}toString(e,t,n){let i=`*${this.source}`;if(e){if(is(this.source),e.options.verifyAliasOrder&&!e.anchors.has(this.source)){let a=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new Error(a)}if(e.implicitKey)return`${i} `}return i}};function as(s,e,t){if(ce(e)){let n=e.resolve(s),i=t&&n&&t.get(n);return i?i.count*i.aliasCount:0}else if(F(e)){let n=0;for(let i of e.items){let a=as(s,i,t);a>n&&(n=a)}return n}else if(B(e)){let n=as(s,e.key,t),i=as(s,e.value,t);return Math.max(n,i)}return 1}var os=s=>!s||typeof s!="function"&&typeof s!="object",_=class extends Be{constructor(e){super(ne),this.value=e}toJSON(e,t){return t?.keep?this.value:G(this.value,e,t)}toString(){return String(this.value)}};_.BLOCK_FOLDED="BLOCK_FOLDED";_.BLOCK_LITERAL="BLOCK_LITERAL";_.PLAIN="PLAIN";_.QUOTE_DOUBLE="QUOTE_DOUBLE";_.QUOTE_SINGLE="QUOTE_SINGLE";var oo="tag:yaml.org,2002:";function ro(s,e,t){if(e){let n=t.filter(a=>a.tag===e),i=n.find(a=>!a.format)??n[0];if(!i)throw new Error(`Tag ${e} not found`);return i}return t.find(n=>n.identify?.(s)&&!n.format)}function _e(s,e,t){if(fe(s)&&(s=s.contents),j(s))return s;if(B(s)){let h=t.schema[le].createNode?.(t.schema,null,t);return h.items.push(s),h}(s instanceof String||s instanceof Number||s instanceof Boolean||typeof BigInt<"u"&&s instanceof BigInt)&&(s=s.valueOf());let{aliasDuplicateObjects:n,onAnchor:i,onTagObj:a,schema:o,sourceObjects:l}=t,d;if(n&&s&&typeof s=="object"){if(d=l.get(s),d)return d.anchor??(d.anchor=i(s)),new $e(d.anchor);d={anchor:null,node:null},l.set(s,d)}e?.startsWith("!!")&&(e=oo+e.slice(2));let f=ro(s,e,o.tags);if(!f){if(s&&typeof s.toJSON=="function"&&(s=s.toJSON()),!s||typeof s!="object"){let h=new _(s);return d&&(d.node=h),h}f=s instanceof Map?o[le]:Symbol.iterator in Object(s)?o[Me]:o[le]}a&&(a(f),delete t.onTagObj);let u=f?.createNode?f.createNode(t.schema,s,t):typeof f?.nodeClass?.from=="function"?f.nodeClass.from(t.schema,s,t):new _(s);return e?u.tag=e:f.default||(u.tag=f.tag),d&&(d.node=u),u}function gt(s,e,t){let n=t;for(let i=e.length-1;i>=0;--i){let a=e[i];if(typeof a=="number"&&Number.isInteger(a)&&a>=0){let o=[];o[a]=n,n=o}else n=new Map([[a,n]])}return _e(n,void 0,{aliasDuplicateObjects:!1,keepUndefined:!1,onAnchor:()=>{throw new Error("This should not happen, please report a bug.")},schema:s,sourceObjects:new Map})}var st=s=>s==null||typeof s=="object"&&!!s[Symbol.iterator]().next().done,tt=class extends Be{constructor(e,t){super(e),Object.defineProperty(this,"schema",{value:t,configurable:!0,enumerable:!1,writable:!0})}clone(e){let t=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return e&&(t.schema=e),t.items=t.items.map(n=>j(n)||B(n)?n.clone(e):n),this.range&&(t.range=this.range.slice()),t}addIn(e,t){if(st(e))this.add(t);else{let[n,...i]=e,a=this.get(n,!0);if(F(a))a.addIn(i,t);else if(a===void 0&&this.schema)this.set(n,gt(this.schema,i,t));else throw new Error(`Expected YAML collection at ${n}. Remaining path: ${i}`)}}deleteIn(e){let[t,...n]=e;if(n.length===0)return this.delete(t);let i=this.get(t,!0);if(F(i))return i.deleteIn(n);throw new Error(`Expected YAML collection at ${t}. Remaining path: ${n}`)}getIn(e,t){let[n,...i]=e,a=this.get(n,!0);return i.length===0?!t&&D(a)?a.value:a:F(a)?a.getIn(i,t):void 0}hasAllNullValues(e){return this.items.every(t=>{if(!B(t))return!1;let n=t.value;return n==null||e&&D(n)&&n.value==null&&!n.commentBefore&&!n.comment&&!n.tag})}hasIn(e){let[t,...n]=e;if(n.length===0)return this.has(t);let i=this.get(t,!0);return F(i)?i.hasIn(n):!1}setIn(e,t){let[n,...i]=e;if(i.length===0)this.set(n,t);else{let a=this.get(n,!0);if(F(a))a.setIn(i,t);else if(a===void 0&&this.schema)this.set(n,gt(this.schema,i,t));else throw new Error(`Expected YAML collection at ${n}. Remaining path: ${i}`)}}};var Oi=s=>s.replace(/^(?!$)(?: $)?/gm,"#");function re(s,e){return/^\n+$/.test(s)?s.substring(1):e?s.replace(/^(?! *$)/gm,e):s}var ke=(s,e,t)=>s.endsWith(`
`)?re(t,e):t.includes(`
`)?`
`+re(t,e):(s.endsWith(" ")?"":" ")+t;var dn="flow",rs="block",bt="quoted";function yt(s,e,t="flow",{indentAtStart:n,lineWidth:i=80,minContentWidth:a=20,onFold:o,onOverflow:l}={}){if(!i||i<0)return s;i<a&&(a=0);let d=Math.max(1+a,1+i-e.length);if(s.length<=d)return s;let f=[],u={},h=i-e.length;typeof n=="number"&&(n>i-Math.max(2,a)?f.push(0):h=i-n);let m,b,x=!1,g=-1,y=-1,v=-1;t===rs&&(g=Mi(s,g,e.length),g!==-1&&(h=g+d));for(let A;A=s[g+=1];){if(t===bt&&A==="\\"){switch(y=g,s[g+1]){case"x":g+=3;break;case"u":g+=5;break;case"U":g+=9;break;default:g+=1}v=g}if(A===`
`)t===rs&&(g=Mi(s,g,e.length)),h=g+e.length+d,m=void 0;else{if(A===" "&&b&&b!==" "&&b!==`
`&&b!=="	"){let E=s[g+1];E&&E!==" "&&E!==`
`&&E!=="	"&&(m=g)}if(g>=h)if(m)f.push(m),h=m+d,m=void 0;else if(t===bt){for(;b===" "||b==="	";)b=A,A=s[g+=1],x=!0;let E=g>v+1?g-2:y-1;if(u[E])return s;f.push(E),u[E]=!0,h=E+d,m=void 0}else x=!0}b=A}if(x&&l&&l(),f.length===0)return s;o&&o();let w=s.slice(0,f[0]);for(let A=0;A<f.length;++A){let E=f[A],L=f[A+1]||s.length;E===0?w=`
${e}${s.slice(0,L)}`:(t===bt&&u[E]&&(w+=`${s[E]}\\`),w+=`
${e}${s.slice(E+1,L)}`)}return w}function Mi(s,e,t){let n=e,i=e+1,a=s[i];for(;a===" "||a==="	";)if(e<i+t)a=s[++e];else{do a=s[++e];while(a&&a!==`
`);n=e,i=e+1,a=s[i]}return n}var cs=(s,e)=>({indentAtStart:e?s.indent.length:s.indentAtStart,lineWidth:s.options.lineWidth,minContentWidth:s.options.minContentWidth}),fs=s=>/^(%|---|\.\.\.)/m.test(s);function lo(s,e,t){if(!e||e<0)return!1;let n=e-t,i=s.length;if(i<=n)return!1;for(let a=0,o=0;a<i;++a)if(s[a]===`
`){if(a-o>n)return!0;if(o=a+1,i-o<=n)return!1}return!0}function wt(s,e){let t=JSON.stringify(s);if(e.options.doubleQuotedAsJSON)return t;let{implicitKey:n}=e,i=e.options.doubleQuotedMinMultiLineLength,a=e.indent||(fs(s)?"  ":""),o="",l=0;for(let d=0,f=t[d];f;f=t[++d])if(f===" "&&t[d+1]==="\\"&&t[d+2]==="n"&&(o+=t.slice(l,d)+"\\ ",d+=1,l=d,f="\\"),f==="\\")switch(t[d+1]){case"u":{o+=t.slice(l,d);let u=t.substr(d+2,4);switch(u){case"0000":o+="\\0";break;case"0007":o+="\\a";break;case"000b":o+="\\v";break;case"001b":o+="\\e";break;case"0085":o+="\\N";break;case"00a0":o+="\\_";break;case"2028":o+="\\L";break;case"2029":o+="\\P";break;default:u.substr(0,2)==="00"?o+="\\x"+u.substr(2):o+=t.substr(d,6)}d+=5,l=d+1}break;case"n":if(n||t[d+2]==='"'||t.length<i)d+=1;else{for(o+=t.slice(l,d)+`

`;t[d+2]==="\\"&&t[d+3]==="n"&&t[d+4]!=='"';)o+=`
`,d+=2;o+=a,t[d+2]===" "&&(o+="\\"),d+=1,l=d+1}break;default:d+=1}return o=l?o+t.slice(l):t,n?o:yt(o,a,bt,cs(e,!1))}function un(s,e){if(e.options.singleQuote===!1||e.implicitKey&&s.includes(`
`)||/[ \t]\n|\n[ \t]/.test(s))return wt(s,e);let t=e.indent||(fs(s)?"  ":""),n="'"+s.replace(/'/g,"''").replace(/\n+/g,`$&
${t}`)+"'";return e.implicitKey?n:yt(n,t,dn,cs(e,!1))}function nt(s,e){let{singleQuote:t}=e.options,n;if(t===!1)n=wt;else{let i=s.includes('"'),a=s.includes("'");i&&!a?n=un:a&&!i?n=wt:n=t?un:wt}return n(s,e)}var pn;try{pn=new RegExp(`(^|(?<!
))
+(?!
|$)`,"g")}catch{pn=/\n+(?!\n|$)/g}function ls({comment:s,type:e,value:t},n,i,a){let{blockQuote:o,commentString:l,lineWidth:d}=n.options;if(!o||/\n[\t ]+$/.test(t))return nt(t,n);let f=n.indent||(n.forceBlockIndent||fs(t)?"  ":""),u=o==="literal"?!0:o==="folded"||e===_.BLOCK_FOLDED?!1:e===_.BLOCK_LITERAL?!0:!lo(t,d,f.length);if(!t)return u?`|
`:`>
`;let h,m;for(m=t.length;m>0;--m){let L=t[m-1];if(L!==`
`&&L!=="	"&&L!==" ")break}let b=t.substring(m),x=b.indexOf(`
`);x===-1?h="-":t===b||x!==b.length-1?(h="+",a&&a()):h="",b&&(t=t.slice(0,-b.length),b[b.length-1]===`
`&&(b=b.slice(0,-1)),b=b.replace(pn,`$&${f}`));let g=!1,y,v=-1;for(y=0;y<t.length;++y){let L=t[y];if(L===" ")g=!0;else if(L===`
`)v=y;else break}let w=t.substring(0,v<y?v+1:y);w&&(t=t.substring(w.length),w=w.replace(/\n+/g,`$&${f}`));let E=(g?f?"2":"1":"")+h;if(s&&(E+=" "+l(s.replace(/ ?[\r\n]+/g," ")),i&&i()),!u){let L=t.replace(/\n+/g,`
$&`).replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g,"$1$2").replace(/\n+/g,`$&${f}`),C=!1,P=cs(n,!0);o!=="folded"&&e!==_.BLOCK_FOLDED&&(P.onOverflow=()=>{C=!0});let $=yt(`${w}${L}${b}`,f,rs,P);if(!C)return`>${E}
${f}${$}`}return t=t.replace(/\n+/g,`$&${f}`),`|${E}
${f}${w}${t}${b}`}function co(s,e,t,n){let{type:i,value:a}=s,{actualString:o,implicitKey:l,indent:d,indentStep:f,inFlow:u}=e;if(l&&a.includes(`
`)||u&&/[[\]{},]/.test(a))return nt(a,e);if(/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(a))return l||u||!a.includes(`
`)?nt(a,e):ls(s,e,t,n);if(!l&&!u&&i!==_.PLAIN&&a.includes(`
`))return ls(s,e,t,n);if(fs(a)){if(d==="")return e.forceBlockIndent=!0,ls(s,e,t,n);if(l&&d===f)return nt(a,e)}let h=a.replace(/\n+/g,`$&
${d}`);if(o){let m=g=>g.default&&g.tag!=="tag:yaml.org,2002:str"&&g.test?.test(h),{compat:b,tags:x}=e.doc.schema;if(x.some(m)||b?.some(m))return nt(a,e)}return l?h:yt(h,d,dn,cs(e,!1))}function Ge(s,e,t,n){let{implicitKey:i,inFlow:a}=e,o=typeof s.value=="string"?s:Object.assign({},s,{value:String(s.value)}),{type:l}=s;l!==_.QUOTE_DOUBLE&&/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(o.value)&&(l=_.QUOTE_DOUBLE);let d=u=>{switch(u){case _.BLOCK_FOLDED:case _.BLOCK_LITERAL:return i||a?nt(o.value,e):ls(o,e,t,n);case _.QUOTE_DOUBLE:return wt(o.value,e);case _.QUOTE_SINGLE:return un(o.value,e);case _.PLAIN:return co(o,e,t,n);default:return null}},f=d(l);if(f===null){let{defaultKeyType:u,defaultStringType:h}=e.options,m=i&&u||h;if(f=d(m),f===null)throw new Error(`Unsupported default string type ${m}`)}return f}function ds(s,e){let t=Object.assign({blockQuote:!0,commentString:Oi,defaultKeyType:null,defaultStringType:"PLAIN",directives:null,doubleQuotedAsJSON:!1,doubleQuotedMinMultiLineLength:40,falseStr:"false",flowCollectionPadding:!0,indentSeq:!0,lineWidth:80,minContentWidth:20,nullStr:"null",simpleKeys:!1,singleQuote:null,trailingComma:!1,trueStr:"true",verifyAliasOrder:!0},s.schema.toStringOptions,e),n;switch(t.collectionStyle){case"block":n=!1;break;case"flow":n=!0;break;default:n=null}return{anchors:new Set,doc:s,flowCollectionPadding:t.flowCollectionPadding?" ":"",indent:"",indentStep:typeof t.indent=="number"?" ".repeat(t.indent):"  ",inFlow:n,options:t}}function fo(s,e){if(e.tag){let i=s.filter(a=>a.tag===e.tag);if(i.length>0)return i.find(a=>a.format===e.format)??i[0]}let t,n;if(D(e)){n=e.value;let i=s.filter(a=>a.identify?.(n));if(i.length>1){let a=i.filter(o=>o.test);a.length>0&&(i=a)}t=i.find(a=>a.format===e.format)??i.find(a=>!a.format)}else n=e,t=s.find(i=>i.nodeClass&&n instanceof i.nodeClass);if(!t){let i=n?.constructor?.name??(n===null?"null":typeof n);throw new Error(`Tag not resolved for ${i} value`)}return t}function uo(s,e,{anchors:t,doc:n}){if(!n.directives)return"";let i=[],a=(D(s)||F(s))&&s.anchor;a&&is(a)&&(t.add(a),i.push(`&${a}`));let o=s.tag??(e.default?null:e.tag);return o&&i.push(n.directives.tagString(o)),i.join(" ")}function Ce(s,e,t,n){if(B(s))return s.toString(e,t,n);if(ce(s)){if(e.doc.directives)return s.toString(e);if(e.resolvedAliases?.has(s))throw new TypeError("Cannot stringify circular structure without alias nodes");e.resolvedAliases?e.resolvedAliases.add(s):e.resolvedAliases=new Set([s]),s=s.resolve(e.doc)}let i,a=j(s)?s:e.doc.createNode(s,{onTagObj:d=>i=d});i??(i=fo(e.doc.schema.tags,a));let o=uo(a,i,e);o.length>0&&(e.indentAtStart=(e.indentAtStart??0)+o.length+1);let l=typeof i.stringify=="function"?i.stringify(a,e,t,n):D(a)?Ge(a,e,t,n):a.toString(e,t,n);return o?D(a)||l[0]==="{"||l[0]==="["?`${o} ${l}`:`${o}
${e.indent}${l}`:l}function $i({key:s,value:e},t,n,i){let{allNullValues:a,doc:o,indent:l,indentStep:d,options:{commentString:f,indentSeq:u,simpleKeys:h}}=t,m=j(s)&&s.comment||null;if(h){if(m)throw new Error("With simple keys, key nodes cannot have comments");if(F(s)||!j(s)&&typeof s=="object"){let P="With simple keys, collection cannot be used as a key value";throw new Error(P)}}let b=!h&&(!s||m&&e==null&&!t.inFlow||F(s)||(D(s)?s.type===_.BLOCK_FOLDED||s.type===_.BLOCK_LITERAL:typeof s=="object"));t=Object.assign({},t,{allNullValues:!1,implicitKey:!b&&(h||!a),indent:l+d});let x=!1,g=!1,y=Ce(s,t,()=>x=!0,()=>g=!0);if(!b&&!t.inFlow&&y.length>1024){if(h)throw new Error("With simple keys, single line scalar must not span more than 1024 characters");b=!0}if(t.inFlow){if(a||e==null)return x&&n&&n(),y===""?"?":b?`? ${y}`:y}else if(a&&!h||e==null&&b)return y=`? ${y}`,m&&!x?y+=ke(y,t.indent,f(m)):g&&i&&i(),y;x&&(m=null),b?(m&&(y+=ke(y,t.indent,f(m))),y=`? ${y}
${l}:`):(y=`${y}:`,m&&(y+=ke(y,t.indent,f(m))));let v,w,A;j(e)?(v=!!e.spaceBefore,w=e.commentBefore,A=e.comment):(v=!1,w=null,A=null,e&&typeof e=="object"&&(e=o.createNode(e))),t.implicitKey=!1,!b&&!m&&D(e)&&(t.indentAtStart=y.length+1),g=!1,!u&&d.length>=2&&!t.inFlow&&!b&&ue(e)&&!e.flow&&!e.tag&&!e.anchor&&(t.indent=t.indent.substring(2));let E=!1,L=Ce(e,t,()=>E=!0,()=>g=!0),C=" ";if(m||v||w){if(C=v?`
`:"",w){let P=f(w);C+=`
${re(P,t.indent)}`}L===""&&!t.inFlow?C===`
`&&A&&(C=`

`):C+=`
${t.indent}`}else if(!b&&F(e)){let P=L[0],$=L.indexOf(`
`),U=$!==-1,S=t.inFlow??e.flow??e.items.length===0;if(U||!S){let N=!1;if(U&&(P==="&"||P==="!")){let q=L.indexOf(" ");P==="&"&&q!==-1&&q<$&&L[q+1]==="!"&&(q=L.indexOf(" ",q+1)),(q===-1||$<q)&&(N=!0)}N||(C=`
${t.indent}`)}}else(L===""||L[0]===`
`)&&(C="");return y+=C+L,t.inFlow?E&&n&&n():A&&!E?y+=ke(y,t.indent,f(A)):g&&i&&i(),y}function hn(s,e){(s==="debug"||s==="warn")&&console.warn(e)}var us="<<",pe={identify:s=>s===us||typeof s=="symbol"&&s.description===us,default:"key",tag:"tag:yaml.org,2002:merge",test:/^<<$/,resolve:()=>Object.assign(new _(Symbol(us)),{addToJSMap:gn}),stringify:()=>us},_i=(s,e)=>(pe.identify(e)||D(e)&&(!e.type||e.type===_.PLAIN)&&pe.identify(e.value))&&s?.doc.schema.tags.some(t=>t.tag===pe.tag&&t.default);function gn(s,e,t){let n=Ci(s,t);if(ue(n))for(let i of n.items)mn(s,e,i);else if(Array.isArray(n))for(let i of n)mn(s,e,i);else mn(s,e,n)}function mn(s,e,t){let n=Ci(s,t);if(!de(n))throw new Error("Merge sources must be maps or map aliases");let i=n.toJSON(null,s,Map);for(let[a,o]of i)e instanceof Map?e.has(a)||e.set(a,o):e instanceof Set?e.add(a):Object.prototype.hasOwnProperty.call(e,a)||Object.defineProperty(e,a,{value:o,writable:!0,enumerable:!0,configurable:!0});return e}function Ci(s,e){return s&&ce(e)?e.resolve(s.doc,s):e}function ps(s,e,{key:t,value:n}){if(j(t)&&t.addToJSMap)t.addToJSMap(s,e,n);else if(_i(s,t))gn(s,e,n);else{let i=G(t,"",s);if(e instanceof Map)e.set(i,G(n,i,s));else if(e instanceof Set)e.add(i);else{let a=po(t,i,s),o=G(n,a,s);a in e?Object.defineProperty(e,a,{value:o,writable:!0,enumerable:!0,configurable:!0}):e[a]=o}}return e}function po(s,e,t){if(e===null)return"";if(typeof e!="object")return String(e);if(j(s)&&t?.doc){let n=ds(t.doc,{});n.anchors=new Set;for(let a of t.anchors.keys())n.anchors.add(a.anchor);n.inFlow=!0,n.inStringifyKey=!0;let i=s.toString(n);if(!t.mapKeyWarned){let a=JSON.stringify(i);a.length>40&&(a=a.substring(0,36)+'..."'),hn(t.doc.options.logLevel,`Keys with collection values will be stringified due to JS Object restrictions: ${a}. Set mapAsMap: true to use object keys.`),t.mapKeyWarned=!0}return i}return JSON.stringify(e)}function it(s,e,t){let n=_e(s,void 0,t),i=_e(e,void 0,t);return new Y(n,i)}var Y=class s{constructor(e,t=null){Object.defineProperty(this,Z,{value:ln}),this.key=e,this.value=t}clone(e){let{key:t,value:n}=this;return j(t)&&(t=t.clone(e)),j(n)&&(n=n.clone(e)),new s(t,n)}toJSON(e,t){let n=t?.mapAsMap?new Map:{};return ps(t,n,this)}toString(e,t,n){return e?.doc?$i(this,e,t,n):JSON.stringify(this)}};function ms(s,e,t){return(e.inFlow??s.flow?mo:ho)(s,e,t)}function ho({comment:s,items:e},t,{blockItemPrefix:n,flowChars:i,itemIndent:a,onChompKeep:o,onComment:l}){let{indent:d,options:{commentString:f}}=t,u=Object.assign({},t,{indent:a,type:null}),h=!1,m=[];for(let x=0;x<e.length;++x){let g=e[x],y=null;if(j(g))!h&&g.spaceBefore&&m.push(""),hs(t,m,g.commentBefore,h),g.comment&&(y=g.comment);else if(B(g)){let w=j(g.key)?g.key:null;w&&(!h&&w.spaceBefore&&m.push(""),hs(t,m,w.commentBefore,h))}h=!1;let v=Ce(g,u,()=>y=null,()=>h=!0);y&&(v+=ke(v,a,f(y))),h&&y&&(h=!1),m.push(n+v)}let b;if(m.length===0)b=i.start+i.end;else{b=m[0];for(let x=1;x<m.length;++x){let g=m[x];b+=g?`
${d}${g}`:`
`}}return s?(b+=`
`+re(f(s),d),l&&l()):h&&o&&o(),b}function mo({items:s},e,{flowChars:t,itemIndent:n}){let{indent:i,indentStep:a,flowCollectionPadding:o,options:{commentString:l}}=e;n+=a;let d=Object.assign({},e,{indent:n,inFlow:!0,type:null}),f=!1,u=0,h=[];for(let x=0;x<s.length;++x){let g=s[x],y=null;if(j(g))g.spaceBefore&&h.push(""),hs(e,h,g.commentBefore,!1),g.comment&&(y=g.comment);else if(B(g)){let w=j(g.key)?g.key:null;w&&(w.spaceBefore&&h.push(""),hs(e,h,w.commentBefore,!1),w.comment&&(f=!0));let A=j(g.value)?g.value:null;A?(A.comment&&(y=A.comment),A.commentBefore&&(f=!0)):g.value==null&&w?.comment&&(y=w.comment)}y&&(f=!0);let v=Ce(g,d,()=>y=null);f||(f=h.length>u||v.includes(`
`)),x<s.length-1?v+=",":e.options.trailingComma&&(e.options.lineWidth>0&&(f||(f=h.reduce((w,A)=>w+A.length+2,2)+(v.length+2)>e.options.lineWidth)),f&&(v+=",")),y&&(v+=ke(v,n,l(y))),h.push(v),u=h.length}let{start:m,end:b}=t;if(h.length===0)return m+b;if(!f){let x=h.reduce((g,y)=>g+y.length+2,2);f=e.options.lineWidth>0&&x>e.options.lineWidth}if(f){let x=m;for(let g of h)x+=g?`
${a}${i}${g}`:`
`;return`${x}
${i}${b}`}else return`${m}${o}${h.join(" ")}${o}${b}`}function hs({indent:s,options:{commentString:e}},t,n,i){if(n&&i&&(n=n.replace(/^\n+/,"")),n){let a=re(e(n),s);t.push(a.trimStart())}}function je(s,e){let t=D(e)?e.value:e;for(let n of s)if(B(n)&&(n.key===e||n.key===t||D(n.key)&&n.key.value===t))return n}var V=class extends tt{static get tagName(){return"tag:yaml.org,2002:map"}constructor(e){super(le,e),this.items=[]}static from(e,t,n){let{keepUndefined:i,replacer:a}=n,o=new this(e),l=(d,f)=>{if(typeof a=="function")f=a.call(t,d,f);else if(Array.isArray(a)&&!a.includes(d))return;(f!==void 0||i)&&o.items.push(it(d,f,n))};if(t instanceof Map)for(let[d,f]of t)l(d,f);else if(t&&typeof t=="object")for(let d of Object.keys(t))l(d,t[d]);return typeof e.sortMapEntries=="function"&&o.items.sort(e.sortMapEntries),o}add(e,t){let n;B(e)?n=e:!e||typeof e!="object"||!("key"in e)?n=new Y(e,e?.value):n=new Y(e.key,e.value);let i=je(this.items,n.key),a=this.schema?.sortMapEntries;if(i){if(!t)throw new Error(`Key ${n.key} already set`);D(i.value)&&os(n.value)?i.value.value=n.value:i.value=n.value}else if(a){let o=this.items.findIndex(l=>a(n,l)<0);o===-1?this.items.push(n):this.items.splice(o,0,n)}else this.items.push(n)}delete(e){let t=je(this.items,e);return t?this.items.splice(this.items.indexOf(t),1).length>0:!1}get(e,t){let i=je(this.items,e)?.value;return(!t&&D(i)?i.value:i)??void 0}has(e){return!!je(this.items,e)}set(e,t){this.add(new Y(e,t),!0)}toJSON(e,t,n){let i=n?new n:t?.mapAsMap?new Map:{};t?.onCreate&&t.onCreate(i);for(let a of this.items)ps(t,i,a);return i}toString(e,t,n){if(!e)return JSON.stringify(this);for(let i of this.items)if(!B(i))throw new Error(`Map items must all be pairs; found ${JSON.stringify(i)} instead`);return!e.allNullValues&&this.hasAllNullValues(!1)&&(e=Object.assign({},e,{allNullValues:!0})),ms(this,e,{blockItemPrefix:"",flowChars:{start:"{",end:"}"},itemIndent:e.indent||"",onChompKeep:n,onComment:t})}};var he={collection:"map",default:!0,nodeClass:V,tag:"tag:yaml.org,2002:map",resolve(s,e){return de(s)||e("Expected a mapping for this tag"),s},createNode:(s,e,t)=>V.from(s,e,t)};var X=class extends tt{static get tagName(){return"tag:yaml.org,2002:seq"}constructor(e){super(Me,e),this.items=[]}add(e){this.items.push(e)}delete(e){let t=gs(e);return typeof t!="number"?!1:this.items.splice(t,1).length>0}get(e,t){let n=gs(e);if(typeof n!="number")return;let i=this.items[n];return!t&&D(i)?i.value:i}has(e){let t=gs(e);return typeof t=="number"&&t<this.items.length}set(e,t){let n=gs(e);if(typeof n!="number")throw new Error(`Expected a valid index, not ${e}.`);let i=this.items[n];D(i)&&os(t)?i.value=t:this.items[n]=t}toJSON(e,t){let n=[];t?.onCreate&&t.onCreate(n);let i=0;for(let a of this.items)n.push(G(a,String(i++),t));return n}toString(e,t,n){return e?ms(this,e,{blockItemPrefix:"- ",flowChars:{start:"[",end:"]"},itemIndent:(e.indent||"")+"  ",onChompKeep:n,onComment:t}):JSON.stringify(this)}static from(e,t,n){let{replacer:i}=n,a=new this(e);if(t&&Symbol.iterator in Object(t)){let o=0;for(let l of t){if(typeof i=="function"){let d=t instanceof Set?l:String(o++);l=i.call(t,d,l)}a.items.push(_e(l,void 0,n))}}return a}};function gs(s){let e=D(s)?s.value:s;return e&&typeof e=="string"&&(e=Number(e)),typeof e=="number"&&Number.isInteger(e)&&e>=0?e:null}var me={collection:"seq",default:!0,nodeClass:X,tag:"tag:yaml.org,2002:seq",resolve(s,e){return ue(s)||e("Expected a sequence for this tag"),s},createNode:(s,e,t)=>X.from(s,e,t)};var Re={identify:s=>typeof s=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:s=>s,stringify(s,e,t,n){return e=Object.assign({actualString:!0},e),Ge(s,e,t,n)}};var We={identify:s=>s==null,createNode:()=>new _(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^(?:~|[Nn]ull|NULL)?$/,resolve:()=>new _(null),stringify:({source:s},e)=>typeof s=="string"&&We.test.test(s)?s:e.options.nullStr};var vt={identify:s=>typeof s=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,resolve:s=>new _(s[0]==="t"||s[0]==="T"),stringify({source:s,value:e},t){if(s&&vt.test.test(s)){let n=s[0]==="t"||s[0]==="T";if(e===n)return s}return e?t.options.trueStr:t.options.falseStr}};function J({format:s,minFractionDigits:e,tag:t,value:n}){if(typeof n=="bigint")return String(n);let i=typeof n=="number"?n:Number(n);if(!isFinite(i))return isNaN(i)?".nan":i<0?"-.inf":".inf";let a=Object.is(n,-0)?"-0":JSON.stringify(n);if(!s&&e&&(!t||t==="tag:yaml.org,2002:float")&&/^-?\d/.test(a)&&!a.includes("e")){let o=a.indexOf(".");o<0&&(o=a.length,a+=".");let l=e-(a.length-o-1);for(;l-- >0;)a+="0"}return a}var bs={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:s=>s.slice(-3).toLowerCase()==="nan"?NaN:s[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:J},ys={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,resolve:s=>parseFloat(s),stringify(s){let e=Number(s.value);return isFinite(e)?e.toExponential():J(s)}},ws={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,resolve(s){let e=new _(parseFloat(s)),t=s.indexOf(".");return t!==-1&&s[s.length-1]==="0"&&(e.minFractionDigits=s.length-t-1),e},stringify:J};var vs=s=>typeof s=="bigint"||Number.isInteger(s),bn=(s,e,t,{intAsBigInt:n})=>n?BigInt(s):parseInt(s.substring(e),t);function Ti(s,e,t){let{value:n}=s;return vs(n)&&n>=0?t+n.toString(e):J(s)}var ks={identify:s=>vs(s)&&s>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^0o[0-7]+$/,resolve:(s,e,t)=>bn(s,2,8,t),stringify:s=>Ti(s,8,"0o")},xs={identify:vs,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9]+$/,resolve:(s,e,t)=>bn(s,0,10,t),stringify:J},Ss={identify:s=>vs(s)&&s>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^0x[0-9a-fA-F]+$/,resolve:(s,e,t)=>bn(s,2,16,t),stringify:s=>Ti(s,16,"0x")};var Ii=[he,me,Re,We,vt,ks,xs,Ss,bs,ys,ws];function Pi(s){return typeof s=="bigint"||Number.isInteger(s)}var As=({value:s})=>JSON.stringify(s),go=[{identify:s=>typeof s=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:s=>s,stringify:As},{identify:s=>s==null,createNode:()=>new _(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^null$/,resolve:()=>null,stringify:As},{identify:s=>typeof s=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^true$|^false$/,resolve:s=>s==="true",stringify:As},{identify:Pi,default:!0,tag:"tag:yaml.org,2002:int",test:/^-?(?:0|[1-9][0-9]*)$/,resolve:(s,e,{intAsBigInt:t})=>t?BigInt(s):parseInt(s,10),stringify:({value:s})=>Pi(s)?s.toString():JSON.stringify(s)},{identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,resolve:s=>parseFloat(s),stringify:As}],bo={default:!0,tag:"",test:/^/,resolve(s,e){return e(`Unresolved plain scalar ${JSON.stringify(s)}`),s}},Di=[he,me].concat(go,bo);var kt={identify:s=>s instanceof Uint8Array,default:!1,tag:"tag:yaml.org,2002:binary",resolve(s,e){if(typeof atob=="function"){let t=atob(s.replace(/[\n\r]/g,"")),n=new Uint8Array(t.length);for(let i=0;i<t.length;++i)n[i]=t.charCodeAt(i);return n}else return e("This environment does not support reading binary tags; either Buffer or atob is required"),s},stringify({comment:s,type:e,value:t},n,i,a){if(!t)return"";let o=t,l;if(typeof btoa=="function"){let d="";for(let f=0;f<o.length;++f)d+=String.fromCharCode(o[f]);l=btoa(d)}else throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");if(e??(e=_.BLOCK_LITERAL),e!==_.QUOTE_DOUBLE){let d=Math.max(n.options.lineWidth-n.indent.length,n.options.minContentWidth),f=Math.ceil(l.length/d),u=new Array(f);for(let h=0,m=0;h<f;++h,m+=d)u[h]=l.substr(m,d);l=u.join(e===_.BLOCK_LITERAL?`
`:" ")}return Ge({comment:s,type:e,value:l},n,i,a)}};function yn(s,e){if(ue(s))for(let t=0;t<s.items.length;++t){let n=s.items[t];if(!B(n)){if(de(n)){n.items.length>1&&e("Each pair must have its own sequence indicator");let i=n.items[0]||new Y(new _(null));if(n.commentBefore&&(i.key.commentBefore=i.key.commentBefore?`${n.commentBefore}
${i.key.commentBefore}`:n.commentBefore),n.comment){let a=i.value??i.key;a.comment=a.comment?`${n.comment}
${a.comment}`:n.comment}n=i}s.items[t]=B(n)?n:new Y(n)}}else e("Expected a sequence for this tag");return s}function wn(s,e,t){let{replacer:n}=t,i=new X(s);i.tag="tag:yaml.org,2002:pairs";let a=0;if(e&&Symbol.iterator in Object(e))for(let o of e){typeof n=="function"&&(o=n.call(e,String(a++),o));let l,d;if(Array.isArray(o))if(o.length===2)l=o[0],d=o[1];else throw new TypeError(`Expected [key, value] tuple: ${o}`);else if(o&&o instanceof Object){let f=Object.keys(o);if(f.length===1)l=f[0],d=o[l];else throw new TypeError(`Expected tuple with one key, not ${f.length} keys`)}else l=o;i.items.push(it(l,d,t))}return i}var xt={collection:"seq",default:!1,tag:"tag:yaml.org,2002:pairs",resolve:yn,createNode:wn};var at=class s extends X{constructor(){super(),this.add=V.prototype.add.bind(this),this.delete=V.prototype.delete.bind(this),this.get=V.prototype.get.bind(this),this.has=V.prototype.has.bind(this),this.set=V.prototype.set.bind(this),this.tag=s.tag}toJSON(e,t){if(!t)return super.toJSON(e);let n=new Map;t?.onCreate&&t.onCreate(n);for(let i of this.items){let a,o;if(B(i)?(a=G(i.key,"",t),o=G(i.value,a,t)):a=G(i,"",t),n.has(a))throw new Error("Ordered maps must not include duplicate keys");n.set(a,o)}return n}static from(e,t,n){let i=wn(e,t,n),a=new this;return a.items=i.items,a}};at.tag="tag:yaml.org,2002:omap";var St={collection:"seq",identify:s=>s instanceof Map,nodeClass:at,default:!1,tag:"tag:yaml.org,2002:omap",resolve(s,e){let t=yn(s,e),n=[];for(let{key:i}of t.items)D(i)&&(n.includes(i.value)?e(`Ordered maps must not include duplicate keys: ${i.value}`):n.push(i.value));return Object.assign(new at,t)},createNode:(s,e,t)=>at.from(s,e,t)};function Bi({value:s,source:e},t){return e&&(s?vn:kn).test.test(e)?e:s?t.options.trueStr:t.options.falseStr}var vn={identify:s=>s===!0,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,resolve:()=>new _(!0),stringify:Bi},kn={identify:s=>s===!1,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,resolve:()=>new _(!1),stringify:Bi};var ji={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:s=>s.slice(-3).toLowerCase()==="nan"?NaN:s[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:J},Ri={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,resolve:s=>parseFloat(s.replace(/_/g,"")),stringify(s){let e=Number(s.value);return isFinite(e)?e.toExponential():J(s)}},Fi={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,resolve(s){let e=new _(parseFloat(s.replace(/_/g,""))),t=s.indexOf(".");if(t!==-1){let n=s.substring(t+1).replace(/_/g,"");n[n.length-1]==="0"&&(e.minFractionDigits=n.length)}return e},stringify:J};var At=s=>typeof s=="bigint"||Number.isInteger(s);function Ns(s,e,t,{intAsBigInt:n}){let i=s[0];if((i==="-"||i==="+")&&(e+=1),s=s.substring(e).replace(/_/g,""),n){switch(t){case 2:s=`0b${s}`;break;case 8:s=`0o${s}`;break;case 16:s=`0x${s}`;break}let o=BigInt(s);return i==="-"?BigInt(-1)*o:o}let a=parseInt(s,t);return i==="-"?-1*a:a}function xn(s,e,t){let{value:n}=s;if(At(n)){let i=n.toString(e);return n<0?"-"+t+i.substr(1):t+i}return J(s)}var qi={identify:At,default:!0,tag:"tag:yaml.org,2002:int",format:"BIN",test:/^[-+]?0b[0-1_]+$/,resolve:(s,e,t)=>Ns(s,2,2,t),stringify:s=>xn(s,2,"0b")},Ki={identify:At,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^[-+]?0[0-7_]+$/,resolve:(s,e,t)=>Ns(s,1,8,t),stringify:s=>xn(s,8,"0")},zi={identify:At,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9][0-9_]*$/,resolve:(s,e,t)=>Ns(s,0,10,t),stringify:J},Hi={identify:At,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^[-+]?0x[0-9a-fA-F_]+$/,resolve:(s,e,t)=>Ns(s,2,16,t),stringify:s=>xn(s,16,"0x")};var ot=class s extends V{constructor(e){super(e),this.tag=s.tag}add(e){let t;B(e)?t=e:e&&typeof e=="object"&&"key"in e&&"value"in e&&e.value===null?t=new Y(e.key,null):t=new Y(e,null),je(this.items,t.key)||this.items.push(t)}get(e,t){let n=je(this.items,e);return!t&&B(n)?D(n.key)?n.key.value:n.key:n}set(e,t){if(typeof t!="boolean")throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof t}`);let n=je(this.items,e);n&&!t?this.items.splice(this.items.indexOf(n),1):!n&&t&&this.items.push(new Y(e))}toJSON(e,t){return super.toJSON(e,t,Set)}toString(e,t,n){if(!e)return JSON.stringify(this);if(this.hasAllNullValues(!0))return super.toString(Object.assign({},e,{allNullValues:!0}),t,n);throw new Error("Set items must all have null values")}static from(e,t,n){let{replacer:i}=n,a=new this(e);if(t&&Symbol.iterator in Object(t))for(let o of t)typeof i=="function"&&(o=i.call(t,o,o)),a.items.push(it(o,null,n));return a}};ot.tag="tag:yaml.org,2002:set";var Nt={collection:"map",identify:s=>s instanceof Set,nodeClass:ot,default:!1,tag:"tag:yaml.org,2002:set",createNode:(s,e,t)=>ot.from(s,e,t),resolve(s,e){if(de(s)){if(s.hasAllNullValues(!0))return Object.assign(new ot,s);e("Set items must all have null values")}else e("Expected a mapping for this tag");return s}};function Sn(s,e){let t=s[0],n=t==="-"||t==="+"?s.substring(1):s,i=o=>e?BigInt(o):Number(o),a=n.replace(/_/g,"").split(":").reduce((o,l)=>o*i(60)+i(l),i(0));return t==="-"?i(-1)*a:a}function Ui(s){let{value:e}=s,t=o=>o;if(typeof e=="bigint")t=o=>BigInt(o);else if(isNaN(e)||!isFinite(e))return J(s);let n="";e<0&&(n="-",e*=t(-1));let i=t(60),a=[e%i];return e<60?a.unshift(0):(e=(e-a[0])/i,a.unshift(e%i),e>=60&&(e=(e-a[0])/i,a.unshift(e))),n+a.map(o=>String(o).padStart(2,"0")).join(":").replace(/000000\d*$/,"")}var Ls={identify:s=>typeof s=="bigint"||Number.isInteger(s),default:!0,tag:"tag:yaml.org,2002:int",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,resolve:(s,e,{intAsBigInt:t})=>Sn(s,t),stringify:Ui},Es={identify:s=>typeof s=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,resolve:s=>Sn(s,!1),stringify:Ui},rt={identify:s=>s instanceof Date,default:!0,tag:"tag:yaml.org,2002:timestamp",test:RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),resolve(s){let e=s.match(rt.test);if(!e)throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");let[,t,n,i,a,o,l]=e.map(Number),d=e[7]?Number((e[7]+"00").substr(1,3)):0,f=Date.UTC(t,n-1,i,a||0,o||0,l||0,d),u=e[8];if(u&&u!=="Z"){let h=Sn(u,!1);Math.abs(h)<30&&(h*=60),f-=6e4*h}return new Date(f)},stringify:({value:s})=>s?.toISOString().replace(/(T00:00:00)?\.000Z$/,"")??""};var An=[he,me,Re,We,vn,kn,qi,Ki,zi,Hi,ji,Ri,Fi,kt,pe,St,xt,Nt,Ls,Es,rt];var Yi=new Map([["core",Ii],["failsafe",[he,me,Re]],["json",Di],["yaml11",An],["yaml-1.1",An]]),Vi={binary:kt,bool:vt,float:ws,floatExp:ys,floatNaN:bs,floatTime:Es,int:xs,intHex:Ss,intOct:ks,intTime:Ls,map:he,merge:pe,null:We,omap:St,pairs:xt,seq:me,set:Nt,timestamp:rt},Gi={"tag:yaml.org,2002:binary":kt,"tag:yaml.org,2002:merge":pe,"tag:yaml.org,2002:omap":St,"tag:yaml.org,2002:pairs":xt,"tag:yaml.org,2002:set":Nt,"tag:yaml.org,2002:timestamp":rt};function Os(s,e,t){let n=Yi.get(e);if(n&&!s)return t&&!n.includes(pe)?n.concat(pe):n.slice();let i=n;if(!i)if(Array.isArray(s))i=[];else{let a=Array.from(Yi.keys()).filter(o=>o!=="yaml11").map(o=>JSON.stringify(o)).join(", ");throw new Error(`Unknown schema "${e}"; use one of ${a} or define customTags array`)}if(Array.isArray(s))for(let a of s)i=i.concat(a);else typeof s=="function"&&(i=s(i.slice()));return t&&(i=i.concat(pe)),i.reduce((a,o)=>{let l=typeof o=="string"?Vi[o]:o;if(!l){let d=JSON.stringify(o),f=Object.keys(Vi).map(u=>JSON.stringify(u)).join(", ");throw new Error(`Unknown custom tag ${d}; use one of ${f}`)}return a.includes(l)||a.push(l),a},[])}var yo=(s,e)=>s.key<e.key?-1:s.key>e.key?1:0,Lt=class s{constructor({compat:e,customTags:t,merge:n,resolveKnownTags:i,schema:a,sortMapEntries:o,toStringDefaults:l}){this.compat=Array.isArray(e)?Os(e,"compat"):e?Os(null,e):null,this.name=typeof a=="string"&&a||"core",this.knownTags=i?Gi:{},this.tags=Os(t,this.name,n),this.toStringOptions=l??null,Object.defineProperty(this,le,{value:he}),Object.defineProperty(this,ne,{value:Re}),Object.defineProperty(this,Me,{value:me}),this.sortMapEntries=typeof o=="function"?o:o===!0?yo:null}clone(){let e=Object.create(s.prototype,Object.getOwnPropertyDescriptors(this));return e.tags=this.tags.slice(),e}};function Wi(s,e){let t=[],n=e.directives===!0;if(e.directives!==!1&&s.directives){let d=s.directives.toString(s);d?(t.push(d),n=!0):s.directives.docStart&&(n=!0)}n&&t.push("---");let i=ds(s,e),{commentString:a}=i.options;if(s.commentBefore){t.length!==1&&t.unshift("");let d=a(s.commentBefore);t.unshift(re(d,""))}let o=!1,l=null;if(s.contents){if(j(s.contents)){if(s.contents.spaceBefore&&n&&t.push(""),s.contents.commentBefore){let u=a(s.contents.commentBefore);t.push(re(u,""))}i.forceBlockIndent=!!s.comment,l=s.contents.comment}let d=l?void 0:()=>o=!0,f=Ce(s.contents,i,()=>l=null,d);l&&(f+=ke(f,"",a(l))),(f[0]==="|"||f[0]===">")&&t[t.length-1]==="---"?t[t.length-1]=`--- ${f}`:t.push(f)}else t.push(Ce(s.contents,i));if(s.directives?.docEnd)if(s.comment){let d=a(s.comment);d.includes(`
`)?(t.push("..."),t.push(re(d,""))):t.push(`... ${d}`)}else t.push("...");else{let d=s.comment;d&&o&&(d=d.replace(/^\n+/,"")),d&&((!o||l)&&t[t.length-1]!==""&&t.push(""),t.push(re(a(d),"")))}return t.join(`
`)+`
`}var Te=class s{constructor(e,t,n){this.commentBefore=null,this.comment=null,this.errors=[],this.warnings=[],Object.defineProperty(this,Z,{value:ts});let i=null;typeof t=="function"||Array.isArray(t)?i=t:n===void 0&&t&&(n=t,t=void 0);let a=Object.assign({intAsBigInt:!1,keepSourceTokens:!1,logLevel:"warn",prettyErrors:!0,strict:!0,stringKeys:!1,uniqueKeys:!0,version:"1.2"},n);this.options=a;let{version:o}=a;n?._directives?(this.directives=n._directives.atDocument(),this.directives.yaml.explicit&&(o=this.directives.yaml.version)):this.directives=new ve({version:o}),this.setSchema(o,n),this.contents=e===void 0?null:this.createNode(e,i,n)}clone(){let e=Object.create(s.prototype,{[Z]:{value:ts}});return e.commentBefore=this.commentBefore,e.comment=this.comment,e.errors=this.errors.slice(),e.warnings=this.warnings.slice(),e.options=Object.assign({},this.options),this.directives&&(e.directives=this.directives.clone()),e.schema=this.schema.clone(),e.contents=j(this.contents)?this.contents.clone(e.schema):this.contents,this.range&&(e.range=this.range.slice()),e}add(e){lt(this.contents)&&this.contents.add(e)}addIn(e,t){lt(this.contents)&&this.contents.addIn(e,t)}createAlias(e,t){if(!e.anchor){let n=cn(this);e.anchor=!t||n.has(t)?fn(t||"a",n):t}return new $e(e.anchor)}createNode(e,t,n){let i;if(typeof t=="function")e=t.call({"":e},"",e),i=t;else if(Array.isArray(t)){let y=w=>typeof w=="number"||w instanceof String||w instanceof Number,v=t.filter(y).map(String);v.length>0&&(t=t.concat(v)),i=t}else n===void 0&&t&&(n=t,t=void 0);let{aliasDuplicateObjects:a,anchorPrefix:o,flow:l,keepUndefined:d,onTagObj:f,tag:u}=n??{},{onAnchor:h,setAnchors:m,sourceObjects:b}=Ei(this,o||"a"),x={aliasDuplicateObjects:a??!0,keepUndefined:d??!1,onAnchor:h,onTagObj:f,replacer:i,schema:this.schema,sourceObjects:b},g=_e(e,u,x);return l&&F(g)&&(g.flow=!0),m(),g}createPair(e,t,n={}){let i=this.createNode(e,null,n),a=this.createNode(t,null,n);return new Y(i,a)}delete(e){return lt(this.contents)?this.contents.delete(e):!1}deleteIn(e){return st(e)?this.contents==null?!1:(this.contents=null,!0):lt(this.contents)?this.contents.deleteIn(e):!1}get(e,t){return F(this.contents)?this.contents.get(e,t):void 0}getIn(e,t){return st(e)?!t&&D(this.contents)?this.contents.value:this.contents:F(this.contents)?this.contents.getIn(e,t):void 0}has(e){return F(this.contents)?this.contents.has(e):!1}hasIn(e){return st(e)?this.contents!==void 0:F(this.contents)?this.contents.hasIn(e):!1}set(e,t){this.contents==null?this.contents=gt(this.schema,[e],t):lt(this.contents)&&this.contents.set(e,t)}setIn(e,t){st(e)?this.contents=t:this.contents==null?this.contents=gt(this.schema,Array.from(e),t):lt(this.contents)&&this.contents.setIn(e,t)}setSchema(e,t={}){typeof e=="number"&&(e=String(e));let n;switch(e){case"1.1":this.directives?this.directives.yaml.version="1.1":this.directives=new ve({version:"1.1"}),n={resolveKnownTags:!1,schema:"yaml-1.1"};break;case"1.2":case"next":this.directives?this.directives.yaml.version=e:this.directives=new ve({version:e}),n={resolveKnownTags:!0,schema:"core"};break;case null:this.directives&&delete this.directives,n=null;break;default:{let i=JSON.stringify(e);throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${i}`)}}if(t.schema instanceof Object)this.schema=t.schema;else if(n)this.schema=new Lt(Object.assign(n,t));else throw new Error("With a null YAML version, the { schema: Schema } option is required")}toJS({json:e,jsonArg:t,mapAsMap:n,maxAliasCount:i,onAnchor:a,reviver:o}={}){let l={anchors:new Map,doc:this,keep:!e,mapAsMap:n===!0,mapKeyWarned:!1,maxAliasCount:typeof i=="number"?i:100},d=G(this.contents,t??"",l);if(typeof a=="function")for(let{count:f,res:u}of l.anchors.values())a(u,f);return typeof o=="function"?De(o,{"":d},"",d):d}toJSON(e,t){return this.toJS({json:!0,jsonArg:e,mapAsMap:!1,onAnchor:t})}toString(e={}){if(this.errors.length>0)throw new Error("Document with errors cannot be stringified");if("indent"in e&&(!Number.isInteger(e.indent)||Number(e.indent)<=0)){let t=JSON.stringify(e.indent);throw new Error(`"indent" option must be a positive integer, not ${t}`)}return Wi(this,e)}};function lt(s){if(F(s))return!0;throw new Error("Expected a YAML collection as document contents")}var Et=class extends Error{constructor(e,t,n,i){super(),this.name=e,this.code=n,this.message=i,this.pos=t}},ge=class extends Et{constructor(e,t,n){super("YAMLParseError",e,t,n)}},Ot=class extends Et{constructor(e,t,n){super("YAMLWarning",e,t,n)}},Nn=(s,e)=>t=>{if(t.pos[0]===-1)return;t.linePos=t.pos.map(l=>e.linePos(l));let{line:n,col:i}=t.linePos[0];t.message+=` at line ${n}, column ${i}`;let a=i-1,o=s.substring(e.lineStarts[n-1],e.lineStarts[n]).replace(/[\n\r]+$/,"");if(a>=60&&o.length>80){let l=Math.min(a-39,o.length-79);o="…"+o.substring(l),a-=l-1}if(o.length>80&&(o=o.substring(0,79)+"…"),n>1&&/^ *$/.test(o.substring(0,a))){let l=s.substring(e.lineStarts[n-2],e.lineStarts[n-1]);l.length>80&&(l=l.substring(0,79)+`…
`),o=l+o}if(/[^ ]/.test(o)){let l=1,d=t.linePos[1];d?.line===n&&d.col>i&&(l=Math.max(1,Math.min(d.col-i,80-a)));let f=" ".repeat(a)+"^".repeat(l);t.message+=`:

${o}
${f}
`}};function xe(s,{flow:e,indicator:t,next:n,offset:i,onError:a,parentIndent:o,startOnNewline:l}){let d=!1,f=l,u=l,h="",m="",b=!1,x=!1,g=null,y=null,v=null,w=null,A=null,E=null,L=null;for(let $ of s)switch(x&&($.type!=="space"&&$.type!=="newline"&&$.type!=="comma"&&a($.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),x=!1),g&&(f&&$.type!=="comment"&&$.type!=="newline"&&a(g,"TAB_AS_INDENT","Tabs are not allowed as indentation"),g=null),$.type){case"space":!e&&(t!=="doc-start"||n?.type!=="flow-collection")&&$.source.includes("	")&&(g=$),u=!0;break;case"comment":{u||a($,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");let U=$.source.substring(1)||" ";h?h+=m+U:h=U,m="",f=!1;break}case"newline":f?h?h+=$.source:(!E||t!=="seq-item-ind")&&(d=!0):m+=$.source,f=!0,b=!0,(y||v)&&(w=$),u=!0;break;case"anchor":y&&a($,"MULTIPLE_ANCHORS","A node can have at most one anchor"),$.source.endsWith(":")&&a($.offset+$.source.length-1,"BAD_ALIAS","Anchor ending in : is ambiguous",!0),y=$,L??(L=$.offset),f=!1,u=!1,x=!0;break;case"tag":{v&&a($,"MULTIPLE_TAGS","A node can have at most one tag"),v=$,L??(L=$.offset),f=!1,u=!1,x=!0;break}case t:(y||v)&&a($,"BAD_PROP_ORDER",`Anchors and tags must be after the ${$.source} indicator`),E&&a($,"UNEXPECTED_TOKEN",`Unexpected ${$.source} in ${e??"collection"}`),E=$,f=t==="seq-item-ind"||t==="explicit-key-ind",u=!1;break;case"comma":if(e){A&&a($,"UNEXPECTED_TOKEN",`Unexpected , in ${e}`),A=$,f=!1,u=!1;break}default:a($,"UNEXPECTED_TOKEN",`Unexpected ${$.type} token`),f=!1,u=!1}let C=s[s.length-1],P=C?C.offset+C.source.length:i;return x&&n&&n.type!=="space"&&n.type!=="newline"&&n.type!=="comma"&&(n.type!=="scalar"||n.source!=="")&&a(n.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),g&&(f&&g.indent<=o||n?.type==="block-map"||n?.type==="block-seq")&&a(g,"TAB_AS_INDENT","Tabs are not allowed as indentation"),{comma:A,found:E,spaceBefore:d,comment:h,hasNewline:b,anchor:y,tag:v,newlineAfterProp:w,end:P,start:L??P}}function Fe(s){if(!s)return null;switch(s.type){case"alias":case"scalar":case"double-quoted-scalar":case"single-quoted-scalar":if(s.source.includes(`
`))return!0;if(s.end){for(let e of s.end)if(e.type==="newline")return!0}return!1;case"flow-collection":for(let e of s.items){for(let t of e.start)if(t.type==="newline")return!0;if(e.sep){for(let t of e.sep)if(t.type==="newline")return!0}if(Fe(e.key)||Fe(e.value))return!0}return!1;default:return!0}}function Mt(s,e,t){if(e?.type==="flow-collection"){let n=e.end[0];n.indent===s&&(n.source==="]"||n.source==="}")&&Fe(e)&&t(n,"BAD_INDENT","Flow end indicator should be more indented than parent",!0)}}function Ms(s,e,t){let{uniqueKeys:n}=s.options;if(n===!1)return!1;let i=typeof n=="function"?n:(a,o)=>a===o||D(a)&&D(o)&&a.value===o.value;return e.some(a=>i(a.key,t))}var Xi="All mapping items must start at the same column";function Ji({composeNode:s,composeEmptyNode:e},t,n,i,a){let o=a?.nodeClass??V,l=new o(t.schema);t.atRoot&&(t.atRoot=!1);let d=n.offset,f=null;for(let u of n.items){let{start:h,key:m,sep:b,value:x}=u,g=xe(h,{indicator:"explicit-key-ind",next:m??b?.[0],offset:d,onError:i,parentIndent:n.indent,startOnNewline:!0}),y=!g.found;if(y){if(m&&(m.type==="block-seq"?i(d,"BLOCK_AS_IMPLICIT_KEY","A block sequence may not be used as an implicit map key"):"indent"in m&&m.indent!==n.indent&&i(d,"BAD_INDENT",Xi)),!g.anchor&&!g.tag&&!b){f=g.end,g.comment&&(l.comment?l.comment+=`
`+g.comment:l.comment=g.comment);continue}(g.newlineAfterProp||Fe(m))&&i(m??h[h.length-1],"MULTILINE_IMPLICIT_KEY","Implicit keys need to be on a single line")}else g.found?.indent!==n.indent&&i(d,"BAD_INDENT",Xi);t.atKey=!0;let v=g.end,w=m?s(t,m,g,i):e(t,v,h,null,g,i);t.schema.compat&&Mt(n.indent,m,i),t.atKey=!1,Ms(t,l.items,w)&&i(v,"DUPLICATE_KEY","Map keys must be unique");let A=xe(b??[],{indicator:"map-value-ind",next:x,offset:w.range[2],onError:i,parentIndent:n.indent,startOnNewline:!m||m.type==="block-scalar"});if(d=A.end,A.found){y&&(x?.type==="block-map"&&!A.hasNewline&&i(d,"BLOCK_AS_IMPLICIT_KEY","Nested mappings are not allowed in compact mappings"),t.options.strict&&g.start<A.found.offset-1024&&i(w.range,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit block mapping key"));let E=x?s(t,x,A,i):e(t,d,b,null,A,i);t.schema.compat&&Mt(n.indent,x,i),d=E.range[2];let L=new Y(w,E);t.options.keepSourceTokens&&(L.srcToken=u),l.items.push(L)}else{y&&i(w.range,"MISSING_CHAR","Implicit map keys need to be followed by map values"),A.comment&&(w.comment?w.comment+=`
`+A.comment:w.comment=A.comment);let E=new Y(w);t.options.keepSourceTokens&&(E.srcToken=u),l.items.push(E)}}return f&&f<d&&i(f,"IMPOSSIBLE","Map comment with trailing content"),l.range=[n.offset,d,f??d],l}function Qi({composeNode:s,composeEmptyNode:e},t,n,i,a){let o=a?.nodeClass??X,l=new o(t.schema);t.atRoot&&(t.atRoot=!1),t.atKey&&(t.atKey=!1);let d=n.offset,f=null;for(let{start:u,value:h}of n.items){let m=xe(u,{indicator:"seq-item-ind",next:h,offset:d,onError:i,parentIndent:n.indent,startOnNewline:!0});if(!m.found)if(m.anchor||m.tag||h)h?.type==="block-seq"?i(m.end,"BAD_INDENT","All sequence items must start at the same column"):i(d,"MISSING_CHAR","Sequence item without - indicator");else{f=m.end,m.comment&&(l.comment=m.comment);continue}let b=h?s(t,h,m,i):e(t,m.end,u,null,m,i);t.schema.compat&&Mt(n.indent,h,i),d=b.range[2],l.items.push(b)}return l.range=[n.offset,d,f??d],l}function Se(s,e,t,n){let i="";if(s){let a=!1,o="";for(let l of s){let{source:d,type:f}=l;switch(f){case"space":a=!0;break;case"comment":{t&&!a&&n(l,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");let u=d.substring(1)||" ";i?i+=o+u:i=u,o="";break}case"newline":i&&(o+=d),a=!0;break;default:n(l,"UNEXPECTED_TOKEN",`Unexpected ${f} at node end`)}e+=d.length}}return{comment:i,offset:e}}var Ln="Block collections are not allowed within flow collections",En=s=>s&&(s.type==="block-map"||s.type==="block-seq");function Zi({composeNode:s,composeEmptyNode:e},t,n,i,a){let o=n.start.source==="{",l=o?"flow map":"flow sequence",d=a?.nodeClass??(o?V:X),f=new d(t.schema);f.flow=!0;let u=t.atRoot;u&&(t.atRoot=!1),t.atKey&&(t.atKey=!1);let h=n.offset+n.start.source.length;for(let y=0;y<n.items.length;++y){let v=n.items[y],{start:w,key:A,sep:E,value:L}=v,C=xe(w,{flow:l,indicator:"explicit-key-ind",next:A??E?.[0],offset:h,onError:i,parentIndent:n.indent,startOnNewline:!1});if(!C.found){if(!C.anchor&&!C.tag&&!E&&!L){y===0&&C.comma?i(C.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${l}`):y<n.items.length-1&&i(C.start,"UNEXPECTED_TOKEN",`Unexpected empty item in ${l}`),C.comment&&(f.comment?f.comment+=`
`+C.comment:f.comment=C.comment),h=C.end;continue}!o&&t.options.strict&&Fe(A)&&i(A,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line")}if(y===0)C.comma&&i(C.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${l}`);else if(C.comma||i(C.start,"MISSING_CHAR",`Missing , between ${l} items`),C.comment){let P="";e:for(let $ of w)switch($.type){case"comma":case"space":break;case"comment":P=$.source.substring(1);break e;default:break e}if(P){let $=f.items[f.items.length-1];B($)&&($=$.value??$.key),$.comment?$.comment+=`
`+P:$.comment=P,C.comment=C.comment.substring(P.length+1)}}if(!o&&!E&&!C.found){let P=L?s(t,L,C,i):e(t,C.end,E,null,C,i);f.items.push(P),h=P.range[2],En(L)&&i(P.range,"BLOCK_IN_FLOW",Ln)}else{t.atKey=!0;let P=C.end,$=A?s(t,A,C,i):e(t,P,w,null,C,i);En(A)&&i($.range,"BLOCK_IN_FLOW",Ln),t.atKey=!1;let U=xe(E??[],{flow:l,indicator:"map-value-ind",next:L,offset:$.range[2],onError:i,parentIndent:n.indent,startOnNewline:!1});if(U.found){if(!o&&!C.found&&t.options.strict){if(E)for(let q of E){if(q===U.found)break;if(q.type==="newline"){i(q,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line");break}}C.start<U.found.offset-1024&&i(U.found,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit flow sequence key")}}else L&&("source"in L&&L.source?.[0]===":"?i(L,"MISSING_CHAR",`Missing space after : in ${l}`):i(U.start,"MISSING_CHAR",`Missing , or : between ${l} items`));let S=L?s(t,L,U,i):U.found?e(t,U.end,E,null,U,i):null;S?En(L)&&i(S.range,"BLOCK_IN_FLOW",Ln):U.comment&&($.comment?$.comment+=`
`+U.comment:$.comment=U.comment);let N=new Y($,S);if(t.options.keepSourceTokens&&(N.srcToken=v),o){let q=f;Ms(t,q.items,$)&&i(P,"DUPLICATE_KEY","Map keys must be unique"),q.items.push(N)}else{let q=new V(t.schema);q.flow=!0,q.items.push(N);let Q=(S??$).range;q.range=[$.range[0],Q[1],Q[2]],f.items.push(q)}h=S?S.range[2]:U.end}}let m=o?"}":"]",[b,...x]=n.end,g=h;if(b?.source===m)g=b.offset+b.source.length;else{let y=l[0].toUpperCase()+l.substring(1),v=u?`${y} must end with a ${m}`:`${y} in block collection must be sufficiently indented and end with a ${m}`;i(h,u?"MISSING_CHAR":"BAD_INDENT",v),b&&b.source.length!==1&&x.unshift(b)}if(x.length>0){let y=Se(x,g,t.options.strict,i);y.comment&&(f.comment?f.comment+=`
`+y.comment:f.comment=y.comment),f.range=[n.offset,g,y.offset]}else f.range=[n.offset,g,g];return f}function On(s,e,t,n,i,a){let o=t.type==="block-map"?Ji(s,e,t,n,a):t.type==="block-seq"?Qi(s,e,t,n,a):Zi(s,e,t,n,a),l=o.constructor;return i==="!"||i===l.tagName?(o.tag=l.tagName,o):(i&&(o.tag=i),o)}function ea(s,e,t,n,i){let a=n.tag,o=a?e.directives.tagName(a.source,m=>i(a,"TAG_RESOLVE_FAILED",m)):null;if(t.type==="block-seq"){let{anchor:m,newlineAfterProp:b}=n,x=m&&a?m.offset>a.offset?m:a:m??a;x&&(!b||b.offset<x.offset)&&i(x,"MISSING_CHAR","Missing newline after block sequence props")}let l=t.type==="block-map"?"map":t.type==="block-seq"?"seq":t.start.source==="{"?"map":"seq";if(!a||!o||o==="!"||o===V.tagName&&l==="map"||o===X.tagName&&l==="seq")return On(s,e,t,i,o);let d=e.schema.tags.find(m=>m.tag===o&&m.collection===l);if(!d){let m=e.schema.knownTags[o];if(m?.collection===l)e.schema.tags.push(Object.assign({},m,{default:!1})),d=m;else return m?i(a,"BAD_COLLECTION_TYPE",`${m.tag} used for ${l} collection, but expects ${m.collection??"scalar"}`,!0):i(a,"TAG_RESOLVE_FAILED",`Unresolved tag: ${o}`,!0),On(s,e,t,i,o)}let f=On(s,e,t,i,o,d),u=d.resolve?.(f,m=>i(a,"TAG_RESOLVE_FAILED",m),e.options)??f,h=j(u)?u:new _(u);return h.range=f.range,h.tag=o,d?.format&&(h.format=d.format),h}function Mn(s,e,t){let n=e.offset,i=wo(e,s.options.strict,t);if(!i)return{value:"",type:null,comment:"",range:[n,n,n]};let a=i.mode===">"?_.BLOCK_FOLDED:_.BLOCK_LITERAL,o=e.source?vo(e.source):[],l=o.length;for(let g=o.length-1;g>=0;--g){let y=o[g][1];if(y===""||y==="\r")l=g;else break}if(l===0){let g=i.chomp==="+"&&o.length>0?`
`.repeat(Math.max(1,o.length-1)):"",y=n+i.length;return e.source&&(y+=e.source.length),{value:g,type:a,comment:i.comment,range:[n,y,y]}}let d=e.indent+i.indent,f=e.offset+i.length,u=0;for(let g=0;g<l;++g){let[y,v]=o[g];if(v===""||v==="\r")i.indent===0&&y.length>d&&(d=y.length);else{y.length<d&&t(f+y.length,"MISSING_CHAR","Block scalars with more-indented leading empty lines must use an explicit indentation indicator"),i.indent===0&&(d=y.length),u=g,d===0&&!s.atRoot&&t(f,"BAD_INDENT","Block scalar values in collections must be indented");break}f+=y.length+v.length+1}for(let g=o.length-1;g>=l;--g)o[g][0].length>d&&(l=g+1);let h="",m="",b=!1;for(let g=0;g<u;++g)h+=o[g][0].slice(d)+`
`;for(let g=u;g<l;++g){let[y,v]=o[g];f+=y.length+v.length+1;let w=v[v.length-1]==="\r";if(w&&(v=v.slice(0,-1)),v&&y.length<d){let E=`Block scalar lines must not be less indented than their ${i.indent?"explicit indentation indicator":"first line"}`;t(f-v.length-(w?2:1),"BAD_INDENT",E),y=""}a===_.BLOCK_LITERAL?(h+=m+y.slice(d)+v,m=`
`):y.length>d||v[0]==="	"?(m===" "?m=`
`:!b&&m===`
`&&(m=`

`),h+=m+y.slice(d)+v,m=`
`,b=!0):v===""?m===`
`?h+=`
`:m=`
`:(h+=m+v,m=" ",b=!1)}switch(i.chomp){case"-":break;case"+":for(let g=l;g<o.length;++g)h+=`
`+o[g][0].slice(d);h[h.length-1]!==`
`&&(h+=`
`);break;default:h+=`
`}let x=n+i.length+e.source.length;return{value:h,type:a,comment:i.comment,range:[n,x,x]}}function wo({offset:s,props:e},t,n){if(e[0].type!=="block-scalar-header")return n(e[0],"IMPOSSIBLE","Block scalar header not found"),null;let{source:i}=e[0],a=i[0],o=0,l="",d=-1;for(let m=1;m<i.length;++m){let b=i[m];if(!l&&(b==="-"||b==="+"))l=b;else{let x=Number(b);!o&&x?o=x:d===-1&&(d=s+m)}}d!==-1&&n(d,"UNEXPECTED_TOKEN",`Block scalar header includes extra characters: ${i}`);let f=!1,u="",h=i.length;for(let m=1;m<e.length;++m){let b=e[m];switch(b.type){case"space":f=!0;case"newline":h+=b.source.length;break;case"comment":t&&!f&&n(b,"MISSING_CHAR","Comments must be separated from other tokens by white space characters"),h+=b.source.length,u=b.source.substring(1);break;case"error":n(b,"UNEXPECTED_TOKEN",b.message),h+=b.source.length;break;default:{let x=`Unexpected token in block scalar header: ${b.type}`;n(b,"UNEXPECTED_TOKEN",x);let g=b.source;g&&typeof g=="string"&&(h+=g.length)}}}return{mode:a,indent:o,chomp:l,comment:u,length:h}}function vo(s){let e=s.split(/\n( *)/),t=e[0],n=t.match(/^( *)/),a=[n?.[1]?[n[1],t.slice(n[1].length)]:["",t]];for(let o=1;o<e.length;o+=2)a.push([e[o],e[o+1]]);return a}function $n(s,e,t){let{offset:n,type:i,source:a,end:o}=s,l,d,f=(m,b,x)=>t(n+m,b,x);switch(i){case"scalar":l=_.PLAIN,d=ko(a,f);break;case"single-quoted-scalar":l=_.QUOTE_SINGLE,d=xo(a,f);break;case"double-quoted-scalar":l=_.QUOTE_DOUBLE,d=So(a,f);break;default:return t(s,"UNEXPECTED_TOKEN",`Expected a flow scalar value, but found: ${i}`),{value:"",type:null,comment:"",range:[n,n+a.length,n+a.length]}}let u=n+a.length,h=Se(o,u,e,t);return{value:d,type:l,comment:h.comment,range:[n,u,h.offset]}}function ko(s,e){let t="";switch(s[0]){case"	":t="a tab character";break;case",":t="flow indicator character ,";break;case"%":t="directive indicator character %";break;case"|":case">":{t=`block scalar indicator ${s[0]}`;break}case"@":case"`":{t=`reserved character ${s[0]}`;break}}return t&&e(0,"BAD_SCALAR_START",`Plain value cannot start with ${t}`),ta(s)}function xo(s,e){return(s[s.length-1]!=="'"||s.length===1)&&e(s.length,"MISSING_CHAR","Missing closing 'quote"),ta(s.slice(1,-1)).replace(/''/g,"'")}function ta(s){let e,t;try{e=new RegExp(`(.*?)(?<![ 	])[ 	]*\r?
`,"sy"),t=new RegExp(`[ 	]*(.*?)(?:(?<![ 	])[ 	]*)?\r?
`,"sy")}catch{e=/(.*?)[ \t]*\r?\n/sy,t=/[ \t]*(.*?)[ \t]*\r?\n/sy}let n=e.exec(s);if(!n)return s;let i=n[1],a=" ",o=e.lastIndex;for(t.lastIndex=o;n=t.exec(s);)n[1]===""?a===`
`?i+=a:a=`
`:(i+=a+n[1],a=" "),o=t.lastIndex;let l=/[ \t]*(.*)/sy;return l.lastIndex=o,n=l.exec(s),i+a+(n?.[1]??"")}function So(s,e){let t="";for(let n=1;n<s.length-1;++n){let i=s[n];if(!(i==="\r"&&s[n+1]===`
`))if(i===`
`){let{fold:a,offset:o}=Ao(s,n);t+=a,n=o}else if(i==="\\"){let a=s[++n],o=No[a];if(o)t+=o;else if(a===`
`)for(a=s[n+1];a===" "||a==="	";)a=s[++n+1];else if(a==="\r"&&s[n+1]===`
`)for(a=s[++n+1];a===" "||a==="	";)a=s[++n+1];else if(a==="x"||a==="u"||a==="U"){let l=a==="x"?2:a==="u"?4:8;t+=Lo(s,n+1,l,e),n+=l}else{let l=s.substr(n-1,2);e(n-1,"BAD_DQ_ESCAPE",`Invalid escape sequence ${l}`),t+=l}}else if(i===" "||i==="	"){let a=n,o=s[n+1];for(;o===" "||o==="	";)o=s[++n+1];o!==`
`&&!(o==="\r"&&s[n+2]===`
`)&&(t+=n>a?s.slice(a,n+1):i)}else t+=i}return(s[s.length-1]!=='"'||s.length===1)&&e(s.length,"MISSING_CHAR",'Missing closing "quote'),t}function Ao(s,e){let t="",n=s[e+1];for(;(n===" "||n==="	"||n===`
`||n==="\r")&&!(n==="\r"&&s[e+2]!==`
`);)n===`
`&&(t+=`
`),e+=1,n=s[e+1];return t||(t=" "),{fold:t,offset:e}}var No={0:"\0",a:"\x07",b:"\b",e:"\x1B",f:"\f",n:`
`,r:"\r",t:"	",v:"\v",N:"",_:" ",L:"\u2028",P:"\u2029"," ":" ",'"':'"',"/":"/","\\":"\\","	":"	"};function Lo(s,e,t,n){let i=s.substr(e,t),o=i.length===t&&/^[0-9a-fA-F]+$/.test(i)?parseInt(i,16):NaN;try{return String.fromCodePoint(o)}catch{let l=s.substr(e-2,t+2);return n(e-2,"BAD_DQ_ESCAPE",`Invalid escape sequence ${l}`),l}}function _n(s,e,t,n){let{value:i,type:a,comment:o,range:l}=e.type==="block-scalar"?Mn(s,e,n):$n(e,s.options.strict,n),d=t?s.directives.tagName(t.source,h=>n(t,"TAG_RESOLVE_FAILED",h)):null,f;s.options.stringKeys&&s.atKey?f=s.schema[ne]:d?f=Eo(s.schema,i,d,t,n):e.type==="scalar"?f=Oo(s,i,e,n):f=s.schema[ne];let u;try{let h=f.resolve(i,m=>n(t??e,"TAG_RESOLVE_FAILED",m),s.options);u=D(h)?h:new _(h)}catch(h){let m=h instanceof Error?h.message:String(h);n(t??e,"TAG_RESOLVE_FAILED",m),u=new _(i)}return u.range=l,u.source=i,a&&(u.type=a),d&&(u.tag=d),f.format&&(u.format=f.format),o&&(u.comment=o),u}function Eo(s,e,t,n,i){if(t==="!")return s[ne];let a=[];for(let l of s.tags)if(!l.collection&&l.tag===t)if(l.default&&l.test)a.push(l);else return l;for(let l of a)if(l.test?.test(e))return l;let o=s.knownTags[t];return o&&!o.collection?(s.tags.push(Object.assign({},o,{default:!1,test:void 0})),o):(i(n,"TAG_RESOLVE_FAILED",`Unresolved tag: ${t}`,t!=="tag:yaml.org,2002:str"),s[ne])}function Oo({atKey:s,directives:e,schema:t},n,i,a){let o=t.tags.find(l=>(l.default===!0||s&&l.default==="key")&&l.test?.test(n))||t[ne];if(t.compat){let l=t.compat.find(d=>d.default&&d.test?.test(n))??t[ne];if(o.tag!==l.tag){let d=e.tagString(o.tag),f=e.tagString(l.tag),u=`Value may be parsed as either ${d} or ${f}`;a(i,"TAG_RESOLVE_FAILED",u,!0)}}return o}function sa(s,e,t){if(e){t??(t=e.length);for(let n=t-1;n>=0;--n){let i=e[n];switch(i.type){case"space":case"comment":case"newline":s-=i.source.length;continue}for(i=e[++n];i?.type==="space";)s+=i.source.length,i=e[++n];break}}return s}var Mo={composeNode:Cn,composeEmptyNode:$s};function Cn(s,e,t,n){let i=s.atKey,{spaceBefore:a,comment:o,anchor:l,tag:d}=t,f,u=!0;switch(e.type){case"alias":f=$o(s,e,n),(l||d)&&n(e,"ALIAS_PROPS","An alias node must not specify any properties");break;case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"block-scalar":f=_n(s,e,d,n),l&&(f.anchor=l.source.substring(1));break;case"block-map":case"block-seq":case"flow-collection":try{f=ea(Mo,s,e,t,n),l&&(f.anchor=l.source.substring(1))}catch(h){let m=h instanceof Error?h.message:String(h);n(e,"RESOURCE_EXHAUSTION",m)}break;default:{let h=e.type==="error"?e.message:`Unsupported token (type: ${e.type})`;n(e,"UNEXPECTED_TOKEN",h),u=!1}}return f??(f=$s(s,e.offset,void 0,null,t,n)),l&&f.anchor===""&&n(l,"BAD_ALIAS","Anchor cannot be an empty string"),i&&s.options.stringKeys&&(!D(f)||typeof f.value!="string"||f.tag&&f.tag!=="tag:yaml.org,2002:str")&&n(d??e,"NON_STRING_KEY","With stringKeys, all keys must be strings"),a&&(f.spaceBefore=!0),o&&(e.type==="scalar"&&e.source===""?f.comment=o:f.commentBefore=o),s.options.keepSourceTokens&&u&&(f.srcToken=e),f}function $s(s,e,t,n,{spaceBefore:i,comment:a,anchor:o,tag:l,end:d},f){let u={type:"scalar",offset:sa(e,t,n),indent:-1,source:""},h=_n(s,u,l,f);return o&&(h.anchor=o.source.substring(1),h.anchor===""&&f(o,"BAD_ALIAS","Anchor cannot be an empty string")),i&&(h.spaceBefore=!0),a&&(h.comment=a,h.range[2]=d),h}function $o({options:s},{offset:e,source:t,end:n},i){let a=new $e(t.substring(1));a.source===""&&i(e,"BAD_ALIAS","Alias cannot be an empty string"),a.source.endsWith(":")&&i(e+t.length-1,"BAD_ALIAS","Alias ending in : is ambiguous",!0);let o=e+t.length,l=Se(n,o,s.strict,i);return a.range=[e,o,l.offset],l.comment&&(a.comment=l.comment),a}function na(s,e,{offset:t,start:n,value:i,end:a},o){let l=Object.assign({_directives:e},s),d=new Te(void 0,l),f={atKey:!1,atRoot:!0,directives:d.directives,options:d.options,schema:d.schema},u=xe(n,{indicator:"doc-start",next:i??a?.[0],offset:t,onError:o,parentIndent:0,startOnNewline:!0});u.found&&(d.directives.docStart=!0,i&&(i.type==="block-map"||i.type==="block-seq")&&!u.hasNewline&&o(u.end,"MISSING_CHAR","Block collection cannot start on same line with directives-end marker")),d.contents=i?Cn(f,i,u,o):$s(f,u.end,n,null,u,o);let h=d.contents.range[2],m=Se(a,h,!1,o);return m.comment&&(d.comment=m.comment),d.range=[t,h,m.offset],d}function $t(s){if(typeof s=="number")return[s,s+1];if(Array.isArray(s))return s.length===2?s:[s[0],s[1]];let{offset:e,source:t}=s;return[e,e+(typeof t=="string"?t.length:1)]}function ia(s){let e="",t=!1,n=!1;for(let i=0;i<s.length;++i){let a=s[i];switch(a[0]){case"#":e+=(e===""?"":n?`

`:`
`)+(a.substring(1)||" "),t=!0,n=!1;break;case"%":s[i+1]?.[0]!=="#"&&(i+=1),t=!1;break;default:t||(n=!0),t=!1}}return{comment:e,afterEmptyLine:n}}var _t=class{constructor(e={}){this.doc=null,this.atDirectives=!1,this.prelude=[],this.errors=[],this.warnings=[],this.onError=(t,n,i,a)=>{let o=$t(t);a?this.warnings.push(new Ot(o,n,i)):this.errors.push(new ge(o,n,i))},this.directives=new ve({version:e.version||"1.2"}),this.options=e}decorate(e,t){let{comment:n,afterEmptyLine:i}=ia(this.prelude);if(n){let a=e.contents;if(t)e.comment=e.comment?`${e.comment}
${n}`:n;else if(i||e.directives.docStart||!a)e.commentBefore=n;else if(F(a)&&!a.flow&&a.items.length>0){let o=a.items[0];B(o)&&(o=o.key);let l=o.commentBefore;o.commentBefore=l?`${n}
${l}`:n}else{let o=a.commentBefore;a.commentBefore=o?`${n}
${o}`:n}}if(t){for(let a=0;a<this.errors.length;++a)e.errors.push(this.errors[a]);for(let a=0;a<this.warnings.length;++a)e.warnings.push(this.warnings[a])}else e.errors=this.errors,e.warnings=this.warnings;this.prelude=[],this.errors=[],this.warnings=[]}streamInfo(){return{comment:ia(this.prelude).comment,directives:this.directives,errors:this.errors,warnings:this.warnings}}*compose(e,t=!1,n=-1){for(let i of e)yield*this.next(i);yield*this.end(t,n)}*next(e){switch(e.type){case"directive":this.directives.add(e.source,(t,n,i)=>{let a=$t(e);a[0]+=t,this.onError(a,"BAD_DIRECTIVE",n,i)}),this.prelude.push(e.source),this.atDirectives=!0;break;case"document":{let t=na(this.options,this.directives,e,this.onError);this.atDirectives&&!t.directives.docStart&&this.onError(e,"MISSING_CHAR","Missing directives-end/doc-start indicator line"),this.decorate(t,!1),this.doc&&(yield this.doc),this.doc=t,this.atDirectives=!1;break}case"byte-order-mark":case"space":break;case"comment":case"newline":this.prelude.push(e.source);break;case"error":{let t=e.source?`${e.message}: ${JSON.stringify(e.source)}`:e.message,n=new ge($t(e),"UNEXPECTED_TOKEN",t);this.atDirectives||!this.doc?this.errors.push(n):this.doc.errors.push(n);break}case"doc-end":{if(!this.doc){let n="Unexpected doc-end without preceding document";this.errors.push(new ge($t(e),"UNEXPECTED_TOKEN",n));break}this.doc.directives.docEnd=!0;let t=Se(e.end,e.offset+e.source.length,this.doc.options.strict,this.onError);if(this.decorate(this.doc,!0),t.comment){let n=this.doc.comment;this.doc.comment=n?`${n}
${t.comment}`:t.comment}this.doc.range[2]=t.offset;break}default:this.errors.push(new ge($t(e),"UNEXPECTED_TOKEN",`Unsupported token ${e.type}`))}}*end(e=!1,t=-1){if(this.doc)this.decorate(this.doc,!0),yield this.doc,this.doc=null;else if(e){let n=Object.assign({_directives:this.directives},this.options),i=new Te(void 0,n);this.atDirectives&&this.onError(t,"MISSING_CHAR","Missing directives-end indicator line"),i.range=[0,t,t],this.decorate(i,!1),yield i}}};var Tn=Symbol("break visit"),_o=Symbol("skip children"),aa=Symbol("remove item");function Xe(s,e){"type"in s&&s.type==="document"&&(s={start:s.start,value:s.value}),oa(Object.freeze([]),s,e)}Xe.BREAK=Tn;Xe.SKIP=_o;Xe.REMOVE=aa;Xe.itemAtPath=(s,e)=>{let t=s;for(let[n,i]of e){let a=t?.[n];if(a&&"items"in a)t=a.items[i];else return}return t};Xe.parentCollection=(s,e)=>{let t=Xe.itemAtPath(s,e.slice(0,-1)),n=e[e.length-1][0],i=t?.[n];if(i&&"items"in i)return i;throw new Error("Parent collection not found")};function oa(s,e,t){let n=t(e,s);if(typeof n=="symbol")return n;for(let i of["key","value"]){let a=e[i];if(a&&"items"in a){for(let o=0;o<a.items.length;++o){let l=oa(Object.freeze(s.concat([[i,o]])),a.items[o],t);if(typeof l=="number")o=l-1;else{if(l===Tn)return Tn;l===aa&&(a.items.splice(o,1),o-=1)}}typeof n=="function"&&i==="key"&&(n=n(e,s))}}return typeof n=="function"?n(e,s):n}var In="\uFEFF",Pn="",Dn="",_s="";function ra(s){switch(s){case In:return"byte-order-mark";case Pn:return"doc-mode";case Dn:return"flow-error-end";case _s:return"scalar";case"---":return"doc-start";case"...":return"doc-end";case"":case`
`:case`\r
`:return"newline";case"-":return"seq-item-ind";case"?":return"explicit-key-ind";case":":return"map-value-ind";case"{":return"flow-map-start";case"}":return"flow-map-end";case"[":return"flow-seq-start";case"]":return"flow-seq-end";case",":return"comma"}switch(s[0]){case" ":case"	":return"space";case"#":return"comment";case"%":return"directive-line";case"*":return"alias";case"&":return"anchor";case"!":return"tag";case"'":return"single-quoted-scalar";case'"':return"double-quoted-scalar";case"|":case">":return"block-scalar-header"}return null}function be(s){switch(s){case void 0:case" ":case`
`:case"\r":case"	":return!0;default:return!1}}var la=new Set("0123456789ABCDEFabcdef"),To=new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()"),Cs=new Set(",[]{}"),Io=new Set(` ,[]{}
\r	`),Bn=s=>!s||Io.has(s),Ct=class{constructor(){this.atEnd=!1,this.blockScalarIndent=-1,this.blockScalarKeep=!1,this.buffer="",this.flowKey=!1,this.flowLevel=0,this.indentNext=0,this.indentValue=0,this.lineEndPos=null,this.next=null,this.pos=0}*lex(e,t=!1){if(e){if(typeof e!="string")throw TypeError("source is not a string");this.buffer=this.buffer?this.buffer+e:e,this.lineEndPos=null}this.atEnd=!t;let n=this.next??"stream";for(;n&&(t||this.hasChars(1));)n=yield*this.parseNext(n)}atLineEnd(){let e=this.pos,t=this.buffer[e];for(;t===" "||t==="	";)t=this.buffer[++e];return!t||t==="#"||t===`
`?!0:t==="\r"?this.buffer[e+1]===`
`:!1}charAt(e){return this.buffer[this.pos+e]}continueScalar(e){let t=this.buffer[e];if(this.indentNext>0){let n=0;for(;t===" ";)t=this.buffer[++n+e];if(t==="\r"){let i=this.buffer[n+e+1];if(i===`
`||!i&&!this.atEnd)return e+n+1}return t===`
`||n>=this.indentNext||!t&&!this.atEnd?e+n:-1}if(t==="-"||t==="."){let n=this.buffer.substr(e,3);if((n==="---"||n==="...")&&be(this.buffer[e+3]))return-1}return e}getLine(){let e=this.lineEndPos;return(typeof e!="number"||e!==-1&&e<this.pos)&&(e=this.buffer.indexOf(`
`,this.pos),this.lineEndPos=e),e===-1?this.atEnd?this.buffer.substring(this.pos):null:(this.buffer[e-1]==="\r"&&(e-=1),this.buffer.substring(this.pos,e))}hasChars(e){return this.pos+e<=this.buffer.length}setNext(e){return this.buffer=this.buffer.substring(this.pos),this.pos=0,this.lineEndPos=null,this.next=e,null}peek(e){return this.buffer.substr(this.pos,e)}*parseNext(e){switch(e){case"stream":return yield*this.parseStream();case"line-start":return yield*this.parseLineStart();case"block-start":return yield*this.parseBlockStart();case"doc":return yield*this.parseDocument();case"flow":return yield*this.parseFlowCollection();case"quoted-scalar":return yield*this.parseQuotedScalar();case"block-scalar":return yield*this.parseBlockScalar();case"plain-scalar":return yield*this.parsePlainScalar()}}*parseStream(){let e=this.getLine();if(e===null)return this.setNext("stream");if(e[0]===In&&(yield*this.pushCount(1),e=e.substring(1)),e[0]==="%"){let t=e.length,n=e.indexOf("#");for(;n!==-1;){let a=e[n-1];if(a===" "||a==="	"){t=n-1;break}else n=e.indexOf("#",n+1)}for(;;){let a=e[t-1];if(a===" "||a==="	")t-=1;else break}let i=(yield*this.pushCount(t))+(yield*this.pushSpaces(!0));return yield*this.pushCount(e.length-i),this.pushNewline(),"stream"}if(this.atLineEnd()){let t=yield*this.pushSpaces(!0);return yield*this.pushCount(e.length-t),yield*this.pushNewline(),"stream"}return yield Pn,yield*this.parseLineStart()}*parseLineStart(){let e=this.charAt(0);if(!e&&!this.atEnd)return this.setNext("line-start");if(e==="-"||e==="."){if(!this.atEnd&&!this.hasChars(4))return this.setNext("line-start");let t=this.peek(3);if((t==="---"||t==="...")&&be(this.charAt(3)))return yield*this.pushCount(3),this.indentValue=0,this.indentNext=0,t==="---"?"doc":"stream"}return this.indentValue=yield*this.pushSpaces(!1),this.indentNext>this.indentValue&&!be(this.charAt(1))&&(this.indentNext=this.indentValue),yield*this.parseBlockStart()}*parseBlockStart(){let[e,t]=this.peek(2);if(!t&&!this.atEnd)return this.setNext("block-start");if((e==="-"||e==="?"||e===":")&&be(t)){let n=(yield*this.pushCount(1))+(yield*this.pushSpaces(!0));return this.indentNext=this.indentValue+1,this.indentValue+=n,"block-start"}return"doc"}*parseDocument(){yield*this.pushSpaces(!0);let e=this.getLine();if(e===null)return this.setNext("doc");let t=yield*this.pushIndicators();switch(e[t]){case"#":yield*this.pushCount(e.length-t);case void 0:return yield*this.pushNewline(),yield*this.parseLineStart();case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel=1,"flow";case"}":case"]":return yield*this.pushCount(1),"doc";case"*":return yield*this.pushUntil(Bn),"doc";case'"':case"'":return yield*this.parseQuotedScalar();case"|":case">":return t+=yield*this.parseBlockScalarHeader(),t+=yield*this.pushSpaces(!0),yield*this.pushCount(e.length-t),yield*this.pushNewline(),yield*this.parseBlockScalar();default:return yield*this.parsePlainScalar()}}*parseFlowCollection(){let e,t,n=-1;do e=yield*this.pushNewline(),e>0?(t=yield*this.pushSpaces(!1),this.indentValue=n=t):t=0,t+=yield*this.pushSpaces(!0);while(e+t>0);let i=this.getLine();if(i===null)return this.setNext("flow");if((n!==-1&&n<this.indentNext&&i[0]!=="#"||n===0&&(i.startsWith("---")||i.startsWith("..."))&&be(i[3]))&&!(n===this.indentNext-1&&this.flowLevel===1&&(i[0]==="]"||i[0]==="}")))return this.flowLevel=0,yield Dn,yield*this.parseLineStart();let a=0;for(;i[a]===",";)a+=yield*this.pushCount(1),a+=yield*this.pushSpaces(!0),this.flowKey=!1;switch(a+=yield*this.pushIndicators(),i[a]){case void 0:return"flow";case"#":return yield*this.pushCount(i.length-a),"flow";case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel+=1,"flow";case"}":case"]":return yield*this.pushCount(1),this.flowKey=!0,this.flowLevel-=1,this.flowLevel?"flow":"doc";case"*":return yield*this.pushUntil(Bn),"flow";case'"':case"'":return this.flowKey=!0,yield*this.parseQuotedScalar();case":":{let o=this.charAt(1);if(this.flowKey||be(o)||o===",")return this.flowKey=!1,yield*this.pushCount(1),yield*this.pushSpaces(!0),"flow"}default:return this.flowKey=!1,yield*this.parsePlainScalar()}}*parseQuotedScalar(){let e=this.charAt(0),t=this.buffer.indexOf(e,this.pos+1);if(e==="'")for(;t!==-1&&this.buffer[t+1]==="'";)t=this.buffer.indexOf("'",t+2);else for(;t!==-1;){let a=0;for(;this.buffer[t-1-a]==="\\";)a+=1;if(a%2===0)break;t=this.buffer.indexOf('"',t+1)}let n=this.buffer.substring(0,t),i=n.indexOf(`
`,this.pos);if(i!==-1){for(;i!==-1;){let a=this.continueScalar(i+1);if(a===-1)break;i=n.indexOf(`
`,a)}i!==-1&&(t=i-(n[i-1]==="\r"?2:1))}if(t===-1){if(!this.atEnd)return this.setNext("quoted-scalar");t=this.buffer.length}return yield*this.pushToIndex(t+1,!1),this.flowLevel?"flow":"doc"}*parseBlockScalarHeader(){this.blockScalarIndent=-1,this.blockScalarKeep=!1;let e=this.pos;for(;;){let t=this.buffer[++e];if(t==="+")this.blockScalarKeep=!0;else if(t>"0"&&t<="9")this.blockScalarIndent=Number(t)-1;else if(t!=="-")break}return yield*this.pushUntil(t=>be(t)||t==="#")}*parseBlockScalar(){let e=this.pos-1,t=0,n;e:for(let a=this.pos;n=this.buffer[a];++a)switch(n){case" ":t+=1;break;case`
`:e=a,t=0;break;case"\r":{let o=this.buffer[a+1];if(!o&&!this.atEnd)return this.setNext("block-scalar");if(o===`
`)break}default:break e}if(!n&&!this.atEnd)return this.setNext("block-scalar");if(t>=this.indentNext){this.blockScalarIndent===-1?this.indentNext=t:this.indentNext=this.blockScalarIndent+(this.indentNext===0?1:this.indentNext);do{let a=this.continueScalar(e+1);if(a===-1)break;e=this.buffer.indexOf(`
`,a)}while(e!==-1);if(e===-1){if(!this.atEnd)return this.setNext("block-scalar");e=this.buffer.length}}let i=e+1;for(n=this.buffer[i];n===" ";)n=this.buffer[++i];if(n==="	"){for(;n==="	"||n===" "||n==="\r"||n===`
`;)n=this.buffer[++i];e=i-1}else if(!this.blockScalarKeep)do{let a=e-1,o=this.buffer[a];o==="\r"&&(o=this.buffer[--a]);let l=a;for(;o===" ";)o=this.buffer[--a];if(o===`
`&&a>=this.pos&&a+1+t>l)e=a;else break}while(!0);return yield _s,yield*this.pushToIndex(e+1,!0),yield*this.parseLineStart()}*parsePlainScalar(){let e=this.flowLevel>0,t=this.pos-1,n=this.pos-1,i;for(;i=this.buffer[++n];)if(i===":"){let a=this.buffer[n+1];if(be(a)||e&&Cs.has(a))break;t=n}else if(be(i)){let a=this.buffer[n+1];if(i==="\r"&&(a===`
`?(n+=1,i=`
`,a=this.buffer[n+1]):t=n),a==="#"||e&&Cs.has(a))break;if(i===`
`){let o=this.continueScalar(n+1);if(o===-1)break;n=Math.max(n,o-2)}}else{if(e&&Cs.has(i))break;t=n}return!i&&!this.atEnd?this.setNext("plain-scalar"):(yield _s,yield*this.pushToIndex(t+1,!0),e?"flow":"doc")}*pushCount(e){return e>0?(yield this.buffer.substr(this.pos,e),this.pos+=e,e):0}*pushToIndex(e,t){let n=this.buffer.slice(this.pos,e);return n?(yield n,this.pos+=n.length,n.length):(t&&(yield""),0)}*pushIndicators(){let e=0;e:for(;;){switch(this.charAt(0)){case"!":e+=yield*this.pushTag(),e+=yield*this.pushSpaces(!0);continue e;case"&":e+=yield*this.pushUntil(Bn),e+=yield*this.pushSpaces(!0);continue e;case"-":case"?":case":":{let t=this.flowLevel>0,n=this.charAt(1);if(be(n)||t&&Cs.has(n)){t?this.flowKey&&(this.flowKey=!1):this.indentNext=this.indentValue+1,e+=yield*this.pushCount(1),e+=yield*this.pushSpaces(!0);continue e}}}break e}return e}*pushTag(){if(this.charAt(1)==="<"){let e=this.pos+2,t=this.buffer[e];for(;!be(t)&&t!==">";)t=this.buffer[++e];return yield*this.pushToIndex(t===">"?e+1:e,!1)}else{let e=this.pos+1,t=this.buffer[e];for(;t;)if(To.has(t))t=this.buffer[++e];else if(t==="%"&&la.has(this.buffer[e+1])&&la.has(this.buffer[e+2]))t=this.buffer[e+=3];else break;return yield*this.pushToIndex(e,!1)}}*pushNewline(){let e=this.buffer[this.pos];return e===`
`?yield*this.pushCount(1):e==="\r"&&this.charAt(1)===`
`?yield*this.pushCount(2):0}*pushSpaces(e){let t=this.pos-1,n;do n=this.buffer[++t];while(n===" "||e&&n==="	");let i=t-this.pos;return i>0&&(yield this.buffer.substr(this.pos,i),this.pos=t),i}*pushUntil(e){let t=this.pos,n=this.buffer[t];for(;!e(n);)n=this.buffer[++t];return yield*this.pushToIndex(t,!1)}};var Tt=class{constructor(){this.lineStarts=[],this.addNewLine=e=>this.lineStarts.push(e),this.linePos=e=>{let t=0,n=this.lineStarts.length;for(;t<n;){let a=t+n>>1;this.lineStarts[a]<e?t=a+1:n=a}if(this.lineStarts[t]===e)return{line:t+1,col:1};if(t===0)return{line:0,col:e};let i=this.lineStarts[t-1];return{line:t,col:e-i+1}}}};function qe(s,e){for(let t=0;t<s.length;++t)if(s[t].type===e)return!0;return!1}function ca(s){for(let e=0;e<s.length;++e)switch(s[e].type){case"space":case"comment":case"newline":break;default:return e}return-1}function da(s){switch(s?.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"flow-collection":return!0;default:return!1}}function Ts(s){switch(s.type){case"document":return s.start;case"block-map":{let e=s.items[s.items.length-1];return e.sep??e.start}case"block-seq":return s.items[s.items.length-1].start;default:return[]}}function ct(s){if(s.length===0)return[];let e=s.length;e:for(;--e>=0;)switch(s[e].type){case"doc-start":case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":case"newline":break e}for(;s[++e]?.type==="space";);return s.splice(e,s.length)}function Is(s,e){if(e.length<1e5)Array.prototype.push.apply(s,e);else for(let t=0;t<e.length;++t)s.push(e[t])}function fa(s){if(s.start.type==="flow-seq-start")for(let e of s.items)e.sep&&!e.value&&!qe(e.start,"explicit-key-ind")&&!qe(e.sep,"map-value-ind")&&(e.key&&(e.value=e.key),delete e.key,da(e.value)?e.value.end?Is(e.value.end,e.sep):e.value.end=e.sep:Is(e.start,e.sep),delete e.sep)}var It=class{constructor(e){this.atNewLine=!0,this.atScalar=!1,this.indent=0,this.offset=0,this.onKeyLine=!1,this.stack=[],this.source="",this.type="",this.lexer=new Ct,this.onNewLine=e}*parse(e,t=!1){this.onNewLine&&this.offset===0&&this.onNewLine(0);for(let n of this.lexer.lex(e,t))yield*this.next(n);t||(yield*this.end())}*next(e){if(this.source=e,this.atScalar){this.atScalar=!1,yield*this.step(),this.offset+=e.length;return}let t=ra(e);if(t)if(t==="scalar")this.atNewLine=!1,this.atScalar=!0,this.type="scalar";else{switch(this.type=t,yield*this.step(),t){case"newline":this.atNewLine=!0,this.indent=0,this.onNewLine&&this.onNewLine(this.offset+e.length);break;case"space":this.atNewLine&&e[0]===" "&&(this.indent+=e.length);break;case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":this.atNewLine&&(this.indent+=e.length);break;case"doc-mode":case"flow-error-end":return;default:this.atNewLine=!1}this.offset+=e.length}else{let n=`Not a YAML token: ${e}`;yield*this.pop({type:"error",offset:this.offset,message:n,source:e}),this.offset+=e.length}}*end(){for(;this.stack.length>0;)yield*this.pop()}get sourceToken(){return{type:this.type,offset:this.offset,indent:this.indent,source:this.source}}*step(){let e=this.peek(1);if(this.type==="doc-end"&&e?.type!=="doc-end"){for(;this.stack.length>0;)yield*this.pop();this.stack.push({type:"doc-end",offset:this.offset,source:this.source});return}if(!e)return yield*this.stream();switch(e.type){case"document":return yield*this.document(e);case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return yield*this.scalar(e);case"block-scalar":return yield*this.blockScalar(e);case"block-map":return yield*this.blockMap(e);case"block-seq":return yield*this.blockSequence(e);case"flow-collection":return yield*this.flowCollection(e);case"doc-end":return yield*this.documentEnd(e)}yield*this.pop()}peek(e){return this.stack[this.stack.length-e]}*pop(e){let t=e??this.stack.pop();if(!t)yield{type:"error",offset:this.offset,source:"",message:"Tried to pop an empty stack"};else if(this.stack.length===0)yield t;else{let n=this.peek(1);switch(t.type==="block-scalar"?t.indent="indent"in n?n.indent:0:t.type==="flow-collection"&&n.type==="document"&&(t.indent=0),t.type==="flow-collection"&&fa(t),n.type){case"document":n.value=t;break;case"block-scalar":n.props.push(t);break;case"block-map":{let i=n.items[n.items.length-1];if(i.value){n.items.push({start:[],key:t,sep:[]}),this.onKeyLine=!0;return}else if(i.sep)i.value=t;else{Object.assign(i,{key:t,sep:[]}),this.onKeyLine=!i.explicitKey;return}break}case"block-seq":{let i=n.items[n.items.length-1];i.value?n.items.push({start:[],value:t}):i.value=t;break}case"flow-collection":{let i=n.items[n.items.length-1];!i||i.value?n.items.push({start:[],key:t,sep:[]}):i.sep?i.value=t:Object.assign(i,{key:t,sep:[]});return}default:yield*this.pop(),yield*this.pop(t)}if((n.type==="document"||n.type==="block-map"||n.type==="block-seq")&&(t.type==="block-map"||t.type==="block-seq")){let i=t.items[t.items.length-1];i&&!i.sep&&!i.value&&i.start.length>0&&ca(i.start)===-1&&(t.indent===0||i.start.every(a=>a.type!=="comment"||a.indent<t.indent))&&(n.type==="document"?n.end=i.start:n.items.push({start:i.start}),t.items.splice(-1,1))}}}*stream(){switch(this.type){case"directive-line":yield{type:"directive",offset:this.offset,source:this.source};return;case"byte-order-mark":case"space":case"comment":case"newline":yield this.sourceToken;return;case"doc-mode":case"doc-start":{let e={type:"document",offset:this.offset,start:[]};this.type==="doc-start"&&e.start.push(this.sourceToken),this.stack.push(e);return}}yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML stream`,source:this.source}}*document(e){if(e.value)return yield*this.lineEnd(e);switch(this.type){case"doc-start":{ca(e.start)!==-1?(yield*this.pop(),yield*this.step()):e.start.push(this.sourceToken);return}case"anchor":case"tag":case"space":case"comment":case"newline":e.start.push(this.sourceToken);return}let t=this.startBlockValue(e);t?this.stack.push(t):yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML document`,source:this.source}}*scalar(e){if(this.type==="map-value-ind"){let t=Ts(this.peek(2)),n=ct(t),i;e.end?(i=e.end,i.push(this.sourceToken),delete e.end):i=[this.sourceToken];let a={type:"block-map",offset:e.offset,indent:e.indent,items:[{start:n,key:e,sep:i}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=a}else yield*this.lineEnd(e)}*blockScalar(e){switch(this.type){case"space":case"comment":case"newline":e.props.push(this.sourceToken);return;case"scalar":if(e.source=this.source,this.atNewLine=!0,this.indent=0,this.onNewLine){let t=this.source.indexOf(`
`)+1;for(;t!==0;)this.onNewLine(this.offset+t),t=this.source.indexOf(`
`,t)+1}yield*this.pop();break;default:yield*this.pop(),yield*this.step()}}*blockMap(e){let t=e.items[e.items.length-1];switch(this.type){case"newline":if(this.onKeyLine=!1,t.value){let n="end"in t.value?t.value.end:void 0;(Array.isArray(n)?n[n.length-1]:void 0)?.type==="comment"?n?.push(this.sourceToken):e.items.push({start:[this.sourceToken]})}else t.sep?t.sep.push(this.sourceToken):t.start.push(this.sourceToken);return;case"space":case"comment":if(t.value)e.items.push({start:[this.sourceToken]});else if(t.sep)t.sep.push(this.sourceToken);else{if(this.atIndentedComment(t.start,e.indent)){let i=e.items[e.items.length-2]?.value?.end;if(Array.isArray(i)){Is(i,t.start),i.push(this.sourceToken),e.items.pop();return}}t.start.push(this.sourceToken)}return}if(this.indent>=e.indent){let n=!this.onKeyLine&&this.indent===e.indent,i=n&&(t.sep||t.explicitKey)&&this.type!=="seq-item-ind",a=[];if(i&&t.sep&&!t.value){let o=[];for(let l=0;l<t.sep.length;++l){let d=t.sep[l];switch(d.type){case"newline":o.push(l);break;case"space":break;case"comment":d.indent>e.indent&&(o.length=0);break;default:o.length=0}}o.length>=2&&(a=t.sep.splice(o[1]))}switch(this.type){case"anchor":case"tag":i||t.value?(a.push(this.sourceToken),e.items.push({start:a}),this.onKeyLine=!0):t.sep?t.sep.push(this.sourceToken):t.start.push(this.sourceToken);return;case"explicit-key-ind":!t.sep&&!t.explicitKey?(t.start.push(this.sourceToken),t.explicitKey=!0):i||t.value?(a.push(this.sourceToken),e.items.push({start:a,explicitKey:!0})):this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken],explicitKey:!0}]}),this.onKeyLine=!0;return;case"map-value-ind":if(t.explicitKey)if(t.sep)if(t.value)e.items.push({start:[],key:null,sep:[this.sourceToken]});else if(qe(t.sep,"map-value-ind"))this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:a,key:null,sep:[this.sourceToken]}]});else if(da(t.key)&&!qe(t.sep,"newline")){let o=ct(t.start),l=t.key,d=t.sep;d.push(this.sourceToken),delete t.key,delete t.sep,this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:o,key:l,sep:d}]})}else a.length>0?t.sep=t.sep.concat(a,this.sourceToken):t.sep.push(this.sourceToken);else if(qe(t.start,"newline"))Object.assign(t,{key:null,sep:[this.sourceToken]});else{let o=ct(t.start);this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:o,key:null,sep:[this.sourceToken]}]})}else t.sep?t.value||i?e.items.push({start:a,key:null,sep:[this.sourceToken]}):qe(t.sep,"map-value-ind")?this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[],key:null,sep:[this.sourceToken]}]}):t.sep.push(this.sourceToken):Object.assign(t,{key:null,sep:[this.sourceToken]});this.onKeyLine=!0;return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{let o=this.flowScalar(this.type);i||t.value?(e.items.push({start:a,key:o,sep:[]}),this.onKeyLine=!0):t.sep?this.stack.push(o):(Object.assign(t,{key:o,sep:[]}),this.onKeyLine=!0);return}default:{let o=this.startBlockValue(e);if(o){if(o.type==="block-seq"){if(!t.explicitKey&&t.sep&&!qe(t.sep,"newline")){yield*this.pop({type:"error",offset:this.offset,message:"Unexpected block-seq-ind on same line with key",source:this.source});return}}else n&&e.items.push({start:a});this.stack.push(o);return}}}}yield*this.pop(),yield*this.step()}*blockSequence(e){let t=e.items[e.items.length-1];switch(this.type){case"newline":if(t.value){let n="end"in t.value?t.value.end:void 0;(Array.isArray(n)?n[n.length-1]:void 0)?.type==="comment"?n?.push(this.sourceToken):e.items.push({start:[this.sourceToken]})}else t.start.push(this.sourceToken);return;case"space":case"comment":if(t.value)e.items.push({start:[this.sourceToken]});else{if(this.atIndentedComment(t.start,e.indent)){let i=e.items[e.items.length-2]?.value?.end;if(Array.isArray(i)){Is(i,t.start),i.push(this.sourceToken),e.items.pop();return}}t.start.push(this.sourceToken)}return;case"anchor":case"tag":if(t.value||this.indent<=e.indent)break;t.start.push(this.sourceToken);return;case"seq-item-ind":if(this.indent!==e.indent)break;t.value||qe(t.start,"seq-item-ind")?e.items.push({start:[this.sourceToken]}):t.start.push(this.sourceToken);return}if(this.indent>e.indent){let n=this.startBlockValue(e);if(n){this.stack.push(n);return}}yield*this.pop(),yield*this.step()}*flowCollection(e){let t=e.items[e.items.length-1];if(this.type==="flow-error-end"){let n;do yield*this.pop(),n=this.peek(1);while(n?.type==="flow-collection")}else if(e.end.length===0){switch(this.type){case"comma":case"explicit-key-ind":!t||t.sep?e.items.push({start:[this.sourceToken]}):t.start.push(this.sourceToken);return;case"map-value-ind":!t||t.value?e.items.push({start:[],key:null,sep:[this.sourceToken]}):t.sep?t.sep.push(this.sourceToken):Object.assign(t,{key:null,sep:[this.sourceToken]});return;case"space":case"comment":case"newline":case"anchor":case"tag":!t||t.value?e.items.push({start:[this.sourceToken]}):t.sep?t.sep.push(this.sourceToken):t.start.push(this.sourceToken);return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{let i=this.flowScalar(this.type);!t||t.value?e.items.push({start:[],key:i,sep:[]}):t.sep?this.stack.push(i):Object.assign(t,{key:i,sep:[]});return}case"flow-map-end":case"flow-seq-end":e.end.push(this.sourceToken);return}let n=this.startBlockValue(e);n?this.stack.push(n):(yield*this.pop(),yield*this.step())}else{let n=this.peek(2);if(n.type==="block-map"&&(this.type==="map-value-ind"&&n.indent===e.indent||this.type==="newline"&&!n.items[n.items.length-1].sep))yield*this.pop(),yield*this.step();else if(this.type==="map-value-ind"&&n.type!=="flow-collection"){let i=Ts(n),a=ct(i);fa(e);let o=e.end.splice(1,e.end.length);o.push(this.sourceToken);let l={type:"block-map",offset:e.offset,indent:e.indent,items:[{start:a,key:e,sep:o}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=l}else yield*this.lineEnd(e)}}flowScalar(e){if(this.onNewLine){let t=this.source.indexOf(`
`)+1;for(;t!==0;)this.onNewLine(this.offset+t),t=this.source.indexOf(`
`,t)+1}return{type:e,offset:this.offset,indent:this.indent,source:this.source}}startBlockValue(e){switch(this.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return this.flowScalar(this.type);case"block-scalar-header":return{type:"block-scalar",offset:this.offset,indent:this.indent,props:[this.sourceToken],source:""};case"flow-map-start":case"flow-seq-start":return{type:"flow-collection",offset:this.offset,indent:this.indent,start:this.sourceToken,items:[],end:[]};case"seq-item-ind":return{type:"block-seq",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken]}]};case"explicit-key-ind":{this.onKeyLine=!0;let t=Ts(e),n=ct(t);return n.push(this.sourceToken),{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:n,explicitKey:!0}]}}case"map-value-ind":{this.onKeyLine=!0;let t=Ts(e),n=ct(t);return{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:n,key:null,sep:[this.sourceToken]}]}}}return null}atIndentedComment(e,t){return this.type!=="comment"||this.indent<=t?!1:e.every(n=>n.type==="newline"||n.type==="space")}*documentEnd(e){this.type!=="doc-mode"&&(e.end?e.end.push(this.sourceToken):e.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop()))}*lineEnd(e){switch(this.type){case"comma":case"doc-start":case"doc-end":case"flow-seq-end":case"flow-map-end":case"map-value-ind":yield*this.pop(),yield*this.step();break;case"newline":this.onKeyLine=!1;default:e.end?e.end.push(this.sourceToken):e.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop())}}};function Po(s){let e=s.prettyErrors!==!1;return{lineCounter:s.lineCounter||e&&new Tt||null,prettyErrors:e}}function jn(s,e={}){let{lineCounter:t,prettyErrors:n}=Po(e),i=new It(t?.addNewLine),a=new _t(e),o=null;for(let l of a.compose(i.parse(s),!0,s.length))if(!o)o=l;else if(o.options.logLevel!=="silent"){o.errors.push(new ge(l.range.slice(0,2),"MULTIPLE_DOCS","Source contains multiple documents; please use YAML.parseAllDocuments()"));break}return n&&t&&(o.errors.forEach(Nn(s,t)),o.warnings.forEach(Nn(s,t))),o}function Rn(s,e,t){let n=null;if(typeof e=="function"||Array.isArray(e)?n=e:t===void 0&&e&&(t=e),typeof t=="string"&&(t=t.length),typeof t=="number"){let i=Math.round(t);t=i<1?void 0:i>8?{indent:8}:{indent:i}}if(s===void 0){let{keepUndefined:i}=t??e??{};if(!i)return}return fe(s)&&!n?s.toString(t):new Te(s,n,t).toString(t)}var Ke={en:{panel:{importProject:"Load your ETS project in the Home Assistant KNX panel.",projectUnavailable:"KNX project unavailable. You can enter addresses manually.",notApplied:"Configuration not applied.",discardReload:"Discard your changes and reload the files?",fixture:"Light fixture",newFixture:"New light fixture",pasteYaml:"Paste YAML",fixtureName:"Fixture name",fixtureExample:"Reading lamp",firstBulb:"First bulb",chooseEntity:"Select an entity…",startsDisabled:"This fixture starts disabled. Add the bulbs and controls before you enable it.",yamlImport:"YAML to import",pasteHere:"Paste a fixture configuration here",reviewBeforeSaving:"Check the configuration before saving.",advanced:"Advanced options",yamlFileName:"YAML filename (optional)",automatic:"Automatic",filenameHelp:"Leave blank to use the fixture name. The .yaml extension is added automatically.",cancel:"Cancel",configure:"Configure",nameLength:"Enter a name between 1 and 48 characters.",firstRequired:"Choose the first bulb.",discardChanges:"Discard unsaved changes?",enableConfirm:"Enable live controls? Disable any automations that use the same buttons first.",deleted:"Deleted",saved:"Saved",listenError:"Unable to listen. Check the KNX integration.",unmappedTelegram:"Telegram without an ETS match",useSwitch:"Use for switching",useState:"Use for relay state",useDim:"Use for dimming",retry:"Try again",waitingRelay:"Waiting for a command or relay state.",pressToListen:"Press a button or hold it down to dim.",listening:"Listening on the KNX bus",listenHelp:"Listening reads live bus traffic. Existing controls stay active.",feedbackHelp:"“Always” also sends intermediate values. This applies to every control for this fixture.",brightnessFeedback:"KNX brightness feedback",final:"Only when dimming ends",always:"Always",deleteFixture:"Delete fixture",unsaved:"Unsaved changes",save:"Save",yamlEditor:"YAML editor",configuration:"Configuration",visual:"Visual",copy:"Copy",yamlConfiguration:"YAML configuration",bulb:"Bulb",enableFixture:"Enable this fixture",enabledHelp:"Saving will activate these controls.",disabledHelp:"Controls will stay disabled.",name:"Name",addLight:"Add light",distribution:"Brightness distribution",offsetHelp:"Offsets are relative to the other bulbs. All bulbs reach 100% at full brightness.",travelTime:"Dimming time",restore:"Remember last brightness",restoreHelp:"When disabled, the light turns on at 100%.",brightness:"Brightness",appOnly:"From the app",lastLevel:"Last brightness",fullLevel:"Turn on at 100%",feedback:"KNX feedback",feedbackWithoutKnx:"This fixture reports its state even without a KNX control.",editYaml:"Edit YAML",chooseLight:"Choose a light",select:"Select…",otherLight:"Other light entity…",entityId:"Entity ID",add:"Add",offsetSpread:"Brightness difference",equalBrightness:"Same brightness",enterEntity:"Enter entity ID…",power:"Power supply",directPower:"Direct, no relay",knxRelay:"KNX relay",bulbPowered:"The bulb stays powered",suggestedRelay:"Relay suggested by the ETS project",singlePress:"Single press",doublePress:"Double press",longPress:"Long press",addControl:"Add control",newSource:"New input",chooseSource:"Choose an input…",knxSource:"KNX · ETS project or bus",zigbeeSource:"Zigbee button · HA event",eventSource:"Other Home Assistant event",appControl:"Control from the app only",controls:"Controls",eventEntity:"Event entity",buttonEvent:"Button event",increase:"Brighten",decrease:"Dim",release:"Release",controlName:"Control name",action:"Action",toggle:"Toggle",on:"Turn on",off:"Turn off",dimButton:"Dim with this button",removeControl:"Remove control",done:"Done",eventHelp:"Use the event names your device reports in Home Assistant.",powerInUse:"Already used as a power supply",unlinked:"No actuator assigned",sharedControl:"Shared control",suggestedForFixture:"Suggested for this fixture",dedicatedOutput:"Dedicated output",switchingDimming:"Switching and dimming",switchLight:"Switching",noMatches:"No results. Try Listen or Manual.",searchPlaceholder:"Search by name or address",searchProject:"Search the ETS project",control:"Control",relayState:"Relay state",lightState:"Light state",actuator:"Actuator",knxInputs:"KNX inputs",hide:"Hide",addressesDpt:"Addresses and DPTs",mappings:"Mappings",directOutput:"The wall buttons also switch this output directly.",change:"Change",keepOn:"Keep the bulbs powered",keepOnHelp:"Turning off the bulbs leaves the relay on.",cutPowerHelp:"Turning off the bulbs also cuts their power.",replaceFeedback:"This will replace the current feedback settings for this fixture.",syncHelp:"Smart Lights will write to the following addresses. Check that they are used for feedback only.",enableDim:"Enable dimming",dimHelp:"Hold to dim and release to stop.",syncKnx:"Send state updates to KNX",optionalState:"Light state (optional)",optionalBrightness:"Brightness (optional)",knxButton:"KNX button",relayControl:"Relay command",switchingDpt:"Switching · DPT 1",optionalRelayState:"State (optional)",noActuator:"No actuator assigned in ETS.",unknownAddress:"Address missing from the ETS project.",powerEntity:"Power supply entity",project:"ETS project",listen:"Listen",manual:"Manual",method:"Setup method",back:"Back to configuration",removeKnx:"Remove KNX control",knxControl:"KNX control",addKnx:"Add KNX control",powerType:"Power supply type",haPower:"Home Assistant plug or relay",directHelp:"The bulbs stay powered. Controls only change the light.",confirm:"Confirm",missingActuator:"This address has no actuator.",feedbackRequired:"Enter a state or brightness address for feedback.",press:"Press",holdHint:"Hold − or + to adjust brightness.",testControls:"Test controls",previewLast:"The preview uses the last valid configuration.",validPaused:"✓ Valid YAML · Preview paused",validUpdated:"✓ Valid YAML · Preview updated",paused:"Preview paused",multiplePowerHelp:"You can save all entries in YAML. The preview supports one power supply per fixture.",staysOn:"Always on",followsLight:"Follows the light",powerRelay:"Power relay",preview:"Preview",simulation:"Simulation",noPower:"No power",lightOn:"On",lightOff:"Off",waitingFinal:"Waiting for the final value",waitingCommand:"Waiting for a command",history:"Previous activity",lastAction:"Latest activity",restored:"Power restored →",turnedOff:"Light turned off",useLight:"Use light.name",duplicateLight:"This light has already been added",alreadyPower:"This entity is already the power supply",restoredOff:"Power restored, light off",powerCut:"Power disconnected",copied:"Copied",selected:"Selected · Copy",fromApp:"App control",follow:"Follow 0 / 1",tooLarge:"The file is too large for the editor.",noAliases:"Enter values directly, without YAML aliases.",configBlock:"configuration",enabledBoolean:"enabled must be true or false.",chooseBulbs:"Choose at least one bulb in lights.",lightFormat:"Use light entities in the format light.name.",repeatedBulb:"The same bulb appears twice.",feedbackAddress:"Feedback requires knx.brightness_state.",feedbackMode:"knx.brightness_feedback must be final or always.",addressUsed:"KNX address already in use",controlsList:"Put your controls in a list under controls.",badAction:"Invalid action.",actionHelp:"Use toggle, on or off.",eventFormat:"Enter a source in the format event.name.",eventRequired:"Enter the event name.",address:"address",restoreBoolean:"restore must be true or false.",offsetRange:"Use whole numbers between −100 and +100 for offsets.",durationRange:"Enter a whole number between 1 and 12 seconds.",powerList:"power must be a list. Start each entry with a dash or use power: [].",onePower:"Only one power supply can be active per fixture.",chooseSupply:"Choose either KNX or a Home Assistant entity for this entry.",supplyFormat:"Use switch.name or light.name.",selfPower:"A bulb cannot supply its own power.",duplicatePower:"Duplicate power supply",command:"command",state:"state",keepBoolean:"Set keep_on to true or false.",oneButton:"1 button",filenameFormat:"Use up to 63 lowercase letters, digits or underscores. Start with a letter or digit.",newPoint:"Add fixture",reload:"Reload",configurePoint:"Fixture settings",interactive:"Interactive preview",deleteConfirm:"Permanently delete {file} and remove this fixture?",removeLight:"Remove {name}",lightCount:"{count} lights in this fixture",offsetLabel:"Brightness offset for {name}",curveLabel:"Brightness curves",powerCount:"{count} entries · YAML only",usedBy:"Already used by {name}",relayOutput:"Relay {output}",directRelay:"This button already switches relay {output}. Adding a software control leaves the direct ETS link in place.",keepFeedback:"Feedback from {source} will stay active.",verifyOutput:"Check that output {output} powers “{name}” before confirming.",connectedRelay:"Relay {output} is linked to wall buttons",buttonNumber:"Button {number}",supplies:"{count} power supplies",toggleLight:"Turn the light on or off",lightAt:"Light on at {level}%",stopAt:"Stopped at {level}%",levelAt:"Brightness set to {level}%",invalidBlock:"Invalid “{path}” section.",unknownField:"Unexpected field in {path} · {key}",yamlError:"Invalid YAML. Check the keys, values and indentation.",yamlLine:"Invalid YAML on line {line}. Check the keys, values and indentation.",invalidAddress:"Invalid KNX address in {key}. Example 4/0/11.",controlIndex:"Control {index}",eventAssigned:"{event} is already assigned to {name}.",powerIndex:"Power supply {index}",buttons:"{count} buttons",fileExists:"The file {file} already exists. Choose another name or leave the field blank.",plugExample:"switch.plug",fallbackId:"light_fixture",dimming:"Dimming",dimmingDpt:"Dimming · DPT 3.007",offline:"Offline",feedbackLabel:"Feedback",savedPending:"Saved. Fix the remaining files to apply your changes.",multipleReceivers:"This button already has {count} receivers in ETS. Check the connections before using it.",moreResults:"Show more results ({count} left)"},exceptions:{aliases:{message:"Use explicit values instead of YAML aliases"},invalid_key:{message:"Invalid or duplicate key on line {line}"},mapping:{message:"Expected a YAML mapping"},missing_key:{message:"Missing field · {key}"},unknown_key:{message:"Unknown field · {key}"},invalid_name:{message:"Enter a name between 1 and 48 characters"},invalid_event:{message:"Invalid event"},invalid_entity:{message:"Expected an entity in {domains} · {value}"},invalid_address:{message:"Invalid KNX address · {value}"},address_range:{message:"KNX address out of range · {value}"},virtual_binding:{message:"{slug} · {value} is already a Smart Lights entity"},duplicate_binding:{message:"{slug} · Duplicate assignment · {value}"},binding_in_use:{message:"{slug} · {value} is already used by {owner}"},size:{message:"The file exceeds the 32 KiB limit"},enabled:{message:"enabled must be true or false"},lights:{message:"Choose at least one bulb"},controls:{message:"controls must be a list"},on_off:{message:"Following 0 / 1 requires KNX"},action:{message:"Invalid action"},feedback_address:{message:"Feedback requires knx.brightness_state"},feedback_mode:{message:"knx.brightness_feedback must be final or always"},power_list:{message:"power must be a list"},power_count:{message:"Only one power supply can be active per fixture"},keep_on:{message:"keep_on must be true or false"},restore:{message:"restore must be true or false"},duration:{message:"Dimming time must be between 1 and 12 seconds"},offsets:{message:"offsets must be a mapping"},offset:{message:"Invalid brightness offset · {key}"},folder_link:{message:"The smart_lights folder cannot be a symbolic link"},not_file:{message:"Expected a regular file · {name}"},file_size:{message:"File too large · {name}"},filename:{message:"Invalid filename"},conflict:{message:"This file changed elsewhere. Copy your draft, then reload"},missing_file:{message:"File not found"},updated:{message:"File updated. Reload and try again"},invalid_yaml:{message:"Invalid YAML"},invalid_yaml_line:{message:"Invalid YAML on line {line}"},unavailable:{message:"Smart Lights is unavailable"},disabled:{message:"This fixture is disabled"},invalid_target:{message:"Smart Lights cannot control {target}"},file_error:{message:"Could not read or write the configuration files. Check the Home Assistant logs"},invalid_request:{message:"Incomplete request. Reload the panel and try again"},invalid_files:{message:"Fix these files one at a time before applying changes · {files}"},recover_file:{message:"Another editor changed this file. Recover the previous copy from {file}"},bulbs_failed:{message:"Could not control these lights · {targets}"}}},it:{panel:{importProject:"Carica il progetto ETS nel pannello KNX di Home Assistant.",projectUnavailable:"Progetto KNX non disponibile. Puoi usare gli indirizzi manuali.",notApplied:"Configurazione non applicata.",discardReload:"Scartare le modifiche locali e rileggere i file?",fixture:"Punto luce",newFixture:"Nuovo punto luce",pasteYaml:"Incolla YAML",fixtureName:"Nome del punto luce",fixtureExample:"Lampada da lettura",firstBulb:"Prima lampadina",chooseEntity:"Seleziona un’entità…",startsDisabled:"Il punto luce parte disattivato. Potrai aggiungere altri comandi e lampadine prima di attivarlo.",yamlImport:"YAML da importare",pasteHere:"Incolla qui la configurazione di un punto luce",reviewBeforeSaving:"Controlla la configurazione prima di salvarla.",advanced:"Opzioni avanzate",yamlFileName:"Nome del file YAML (facoltativo)",automatic:"Automatico",filenameHelp:"Lascia vuoto per usare il nome del punto luce. L’estensione .yaml viene aggiunta automaticamente.",cancel:"Annulla",configure:"Configura",nameLength:"Inserisci un nome da 1 a 48 caratteri.",firstRequired:"Scegli la prima lampadina.",discardChanges:"Scartare le modifiche non salvate?",enableConfirm:"Attivare i comandi reali? Disattiva prima eventuali automazioni che usano gli stessi pulsanti.",deleted:"Eliminato",saved:"Salvato",listenError:"Ascolto non disponibile. Verifica l’integrazione KNX.",unmappedTelegram:"Telegramma senza associazione ETS",useSwitch:"Usa per accensione",useState:"Usa per stato relè",useDim:"Usa per dimming",retry:"Riprova",waitingRelay:"In attesa di un comando o dello stato del relè.",pressToListen:"Premi un pulsante oppure tienilo premuto per il dimming.",listening:"In ascolto sul bus",listenHelp:"L’ascolto legge il bus reale. I comandi già configurati restano attivi.",feedbackHelp:"“Sempre” invia anche i livelli intermedi. La scelta vale per tutti i comandi del punto luce.",brightnessFeedback:"Feedback luminosità KNX",final:"Solo a fine regolazione",always:"Sempre",deleteFixture:"Elimina punto luce",unsaved:"Da salvare",save:"Salva",yamlEditor:"Editor YAML",configuration:"Configurazione",visual:"Visuale",copy:"Copia",yamlConfiguration:"Configurazione YAML",bulb:"Lampadina",enableFixture:"Attiva il punto luce",enabledHelp:"Al salvataggio i comandi controlleranno le lampadine.",disabledHelp:"I comandi restano disattivati.",name:"Nome",addLight:"Aggiungi luce",distribution:"Distribuzione luminosità",offsetHelp:"Gli scarti sono relativi tra le luci. A fine corsa tutte raggiungono il 100%.",travelTime:"Durata corsa",restore:"Ricorda l’ultimo livello",restoreHelp:"Se disattivato, la luce si riaccende al 100%.",brightness:"Luminosità",appOnly:"Da app",lastLevel:"Ultimo livello",fullLevel:"Accensione al 100%",feedback:"Feedback KNX",feedbackWithoutKnx:"Il punto luce invia lo stato anche senza un comando KNX associato.",editYaml:"Modifica in YAML",chooseLight:"Scegli una luce",select:"Seleziona…",otherLight:"Altra entità luce…",entityId:"ID entità",add:"Aggiungi",offsetSpread:"Scarto tra le luci",equalBrightness:"Stessa luminosità",enterEntity:"Inserisci ID entità…",power:"Alimentazione",directPower:"Diretta, senza relè",knxRelay:"Relè KNX",bulbPowered:"Lampadina sempre alimentata",suggestedRelay:"Relè suggerito dal progetto ETS",singlePress:"Pressione singola",doublePress:"Doppia pressione",longPress:"Pressione lunga",addControl:"Aggiungi comando",newSource:"Nuova sorgente",chooseSource:"Scegli una sorgente…",knxSource:"KNX · Progetto ETS o bus",zigbeeSource:"Pulsante Zigbee · Evento HA",eventSource:"Altro evento Home Assistant",appControl:"Solo controllo dall’app",controls:"Comandi",eventEntity:"Entità evento",buttonEvent:"Evento del pulsante",increase:"Aumenta",decrease:"Riduci",release:"Rilascio",controlName:"Nome del comando",action:"Azione",toggle:"Inverti stato",on:"Accendi",off:"Spegni",dimButton:"Dimming da questo pulsante",removeControl:"Rimuovi comando",done:"Fine",eventHelp:"Usa i nomi degli eventi esposti dal dispositivo in Home Assistant.",powerInUse:"Già usato come alimentazione",unlinked:"Nessun attuatore associato",sharedControl:"Comando condiviso",suggestedForFixture:"Suggerito per questo punto luce",dedicatedOutput:"Uscita dedicata",switchingDimming:"Accensione e dimming",switchLight:"Accensione",noMatches:"Nessun risultato. Puoi usare Ascolta o Manuale.",searchPlaceholder:"Cerca per nome o indirizzo",searchProject:"Cerca nel progetto ETS",control:"Comando",relayState:"Stato relè",lightState:"Stato luce",actuator:"Attuatore",knxInputs:"Ingressi KNX",hide:"Nascondi",addressesDpt:"Indirizzi e DPT",mappings:"Associazioni",directOutput:"Anche i pulsanti a parete azionano direttamente questa uscita.",change:"Cambia",keepOn:"Mantieni alimentate le luci",keepOnHelp:"OFF spegne le lampadine e lascia attivo il relè.",cutPowerHelp:"OFF interrompe anche l’alimentazione.",replaceFeedback:"Sostituirà il feedback del punto luce.",syncHelp:"Smart Lights scriverà su questi indirizzi. Controlla che servano solo per i ritorni di stato.",enableDim:"Abilita dimming",dimHelp:"Pressione lunga per regolare, rilascio per fermare.",syncKnx:"Sincronizza lo stato con KNX",optionalState:"Stato luce (opz.)",optionalBrightness:"Luminosità (opz.)",knxButton:"Pulsante KNX",relayControl:"Comando relè",switchingDpt:"Accensione · DPT 1",optionalRelayState:"Stato (opzionale)",noActuator:"Nessun attuatore associato in ETS.",unknownAddress:"Indirizzo assente dall’estratto ETS.",powerEntity:"Entità di alimentazione",project:"Progetto ETS",listen:"Ascolta",manual:"Manuale",method:"Metodo di configurazione",back:"Torna alla configurazione",removeKnx:"Rimuovi comando KNX",knxControl:"Comando KNX",addKnx:"Aggiungi comando KNX",powerType:"Tipo di alimentazione",haPower:"Presa o relè Home Assistant",directHelp:"Le lampadine sono sempre alimentate. I comandi agiscono solo sulla luce.",confirm:"Conferma",missingActuator:"Indirizzo senza attuatore.",feedbackRequired:"Indica lo stato o la luminosità da inviare.",press:"Pressione",holdHint:"Tieni premuto − o + per regolare la luminosità.",testControls:"Prova i comandi",previewLast:"L’anteprima usa l’ultima configurazione valida.",validPaused:"✓ YAML valido · Anteprima sospesa",validUpdated:"✓ YAML valido · Anteprima aggiornata",paused:"Anteprima sospesa",multiplePowerHelp:"Puoi salvare tutte le voci in YAML. La simulazione gestisce una sola alimentazione per punto luce.",staysOn:"Sempre attiva",followsLight:"Segue la luce",powerRelay:"Relè di alimentazione",preview:"Anteprima",simulation:"Simulazione",noPower:"Senza alimentazione",lightOn:"Accesa",lightOff:"Spenta",waitingFinal:"In attesa del valore finale",waitingCommand:"In attesa di un comando",history:"Attività precedenti",lastAction:"Ultima attività",restored:"Alimentazione ripristinata →",turnedOff:"Luce spenta",useLight:"Usa light.nome",duplicateLight:"Luce già presente",alreadyPower:"È già l’alimentazione",restoredOff:"alimentazione ripristinata, luce spenta",powerCut:"alimentazione interrotta",copied:"Copiato",selected:"Selezionato · copia",fromApp:"Comando da app",follow:"Segui 0 / 1",tooLarge:"Il testo supera la dimensione gestita dal pannello.",noAliases:"Usa valori espliciti senza alias.",configBlock:"configurazione",enabledBoolean:"enabled richiede true o false.",chooseBulbs:"Scegli almeno una lampadina in lights.",lightFormat:"Usa entità luminose nel formato light.nome.",repeatedBulb:"La stessa luce compare due volte.",feedbackAddress:"Il feedback richiede knx.brightness_state.",feedbackMode:"knx.brightness_feedback richiede final o always.",addressUsed:"Indirizzo KNX già usato",controlsList:"Inserisci i comandi in una lista controls.",badAction:"Azione non valida.",actionHelp:"Usa toggle, on oppure off.",eventFormat:"Indica una sorgente event.nome.",eventRequired:"Specifica il nome dell’evento.",address:"indirizzo",restoreBoolean:"restore richiede true o false.",offsetRange:"Usa scarti interi fra −100 e +100 punti.",durationRange:"Durata da 1 a 12 secondi interi.",powerList:"power deve essere una lista. Metti un trattino davanti a ogni alimentazione oppure usa power: [].",onePower:"La versione attuale supporta una sola alimentazione attiva.",chooseSupply:"Scegli KNX oppure un’entità HA per questa voce.",supplyFormat:"Usa switch.nome oppure light.nome.",selfPower:"Una lampadina non può essere anche la sua alimentazione.",duplicatePower:"Alimentazione duplicata",command:"comando",state:"stato",keepBoolean:"Specifica keep_on con true o false.",oneButton:"1 pulsante",filenameFormat:"Usa fino a 63 lettere minuscole, numeri o trattini bassi. Inizia con una lettera o un numero.",newPoint:"Aggiungi punto luce",reload:"Ricarica",configurePoint:"Configurazione del punto luce",interactive:"Anteprima interattiva",deleteConfirm:"Eliminare definitivamente {file} e rimuovere il punto luce?",removeLight:"Rimuovi {name}",lightCount:"{count} luci nel gruppo",offsetLabel:"Scarto per {name}",curveLabel:"Curve di luminosità",powerCount:"{count} voci · Solo YAML",usedBy:"Già usato da {name}",relayOutput:"Relè {output}",directRelay:"Il pulsante aziona già il relè {output}. Un comando software non elimina il collegamento fisico in ETS.",keepFeedback:"Resta attivo il feedback di {source}.",verifyOutput:"Verifica che l’uscita {output} alimenti «{name}» prima di confermare.",connectedRelay:"Relè {output} collegato ai pulsanti",buttonNumber:"Pulsante {number}",supplies:"{count} alimentazioni",toggleLight:"Accendi o spegni la luce",lightAt:"Luce accesa al {level}%",stopAt:"Arresto al {level}%",levelAt:"Luminosità impostata al {level}%",invalidBlock:"Blocco “{path}” non valido.",unknownField:"Campo non previsto in {path} · {key}",yamlError:"YAML non valido. Controlla chiavi, valori e rientri.",yamlLine:"YAML non valido alla riga {line}. Controlla chiavi, valori e rientri.",invalidAddress:"Indirizzo KNX non valido in {key}. Esempio 4/0/11.",controlIndex:"Comando {index}",eventAssigned:"{event} è già associato a {name}.",powerIndex:"Alimentazione {index}",buttons:"{count} pulsanti",fileExists:"Il file {file} esiste già. Scegli un altro nome o lascia vuoto.",plugExample:"switch.presa",fallbackId:"punto_luce",dimming:"Dimming",dimmingDpt:"Dimming · DPT 3.007",offline:"Offline",feedbackLabel:"Feedback",savedPending:"Salvato. Correggi gli altri file per applicare le modifiche.",multipleReceivers:"Questo pulsante ha già {count} destinatari in ETS. Verifica i collegamenti prima di usarlo.",moreResults:"Mostra altri risultati ({count} rimanenti)"},exceptions:{aliases:{message:"Usa valori espliciti, senza alias YAML"},invalid_key:{message:"Chiave non valida o duplicata alla riga {line}"},mapping:{message:"Attesa una mappa YAML"},missing_key:{message:"Campo mancante · {key}"},unknown_key:{message:"Campo sconosciuto · {key}"},invalid_name:{message:"Nome non valido (1–48 caratteri)"},invalid_event:{message:"Evento non valido"},invalid_entity:{message:"Attesa entità {domains} · {value}"},invalid_address:{message:"Indirizzo KNX non valido · {value}"},address_range:{message:"Indirizzo KNX fuori intervallo · {value}"},virtual_binding:{message:"{slug} · {value} è già una luce Smart Lights"},duplicate_binding:{message:"{slug} · Associazione duplicata · {value}"},binding_in_use:{message:"{slug} · {value} già usato da {owner}"},size:{message:"File troppo grande (massimo 32 KiB)"},enabled:{message:"enabled richiede true o false"},lights:{message:"Scegli almeno una lampadina"},controls:{message:"controls deve essere una lista"},on_off:{message:"Segui 0 / 1 richiede KNX"},action:{message:"Azione non valida"},feedback_address:{message:"Il feedback richiede knx.brightness_state"},feedback_mode:{message:"knx.brightness_feedback richiede final o always"},power_list:{message:"power deve essere una lista"},power_count:{message:"La versione attuale supporta una sola alimentazione attiva per punto luce"},keep_on:{message:"keep_on richiede true o false"},restore:{message:"restore richiede true o false"},duration:{message:"Durata non valida (1–12 secondi)"},offsets:{message:"offsets deve essere una mappa"},offset:{message:"Scarto non valido · {key}"},folder_link:{message:"La cartella smart_lights non può essere un link"},not_file:{message:"File non regolare · {name}"},file_size:{message:"File troppo grande · {name}"},filename:{message:"Nome file non valido"},conflict:{message:"File modificato altrove. Copia la bozza, poi ricarica"},missing_file:{message:"File assente"},updated:{message:"File aggiornato. Ricarica"},invalid_yaml:{message:"YAML non valido"},invalid_yaml_line:{message:"YAML non valido alla riga {line}"},unavailable:{message:"Smart Lights non è disponibile"},disabled:{message:"Punto luce disattivato"},invalid_target:{message:"Smart Lights non può comandare {target}"},file_error:{message:"Impossibile leggere o scrivere i file di configurazione. Controlla i log di Home Assistant"},invalid_request:{message:"Richiesta incompleta. Ricarica il pannello e riprova"},invalid_files:{message:"Correggi questi file uno alla volta per applicare le modifiche · {files}"},recover_file:{message:"Un altro editor ha modificato il file. Puoi recuperare la copia precedente da {file}"},bulbs_failed:{message:"Impossibile comandare queste luci · {targets}"}}}};function ua(s){let e=s?.locale?.language||s?.language||"en",[t,n]=e.toLowerCase().split(/[-_]/),i=t+"-"+n?.toUpperCase();return n&&Object.hasOwn(Ke,i)?i:Object.hasOwn(Ke,t)?t:"en"}function pa(s,e){return e?s.replace(/\{(\w+)\}/g,(t,n)=>e[n]??t):s}function Ps(s){let e=Ke[s]?.panel||Ke.en.panel;return(t,n)=>pa(e[t]??Ke.en.panel[t]??t,n)}var Je=Ps("en");function ha(s,e){let t=s.translation_key;if(t&&s.translation_domain==="smart_lights"){let n=Ke[e]?.exceptions[t]??Ke.en.exceptions[t];if(n){let i=s.translation_placeholders;return(i?.filename?i.filename+" · ":"")+pa(n.message,i)}}return s.message||String(s)}var Ds=s=>({toggle:s("toggle"),on_off:s("follow"),on:s("on"),off:s("off")}),z=(s,e)=>{if(!s)throw Error(e)};function jo(s){if(typeof s!="string"||!/^\d{1,2}\/\d{1,2}\/\d{1,3}$/.test(s))return!1;let[e,t,n]=s.split("/").map(Number);return s===[e,t,n].join("/")&&e<=31&&t<=7&&n<=255&&e+t+n>0}var Fn=s=>typeof s=="string"&&/^light\.[a-z0-9_]+$/.test(s);function Bs(s,e=Je){function t(v,w,A){z(v&&typeof v=="object"&&!Array.isArray(v),e("invalidBlock",{path:w}));for(let E of Object.keys(v))z(A.includes(E),e("unknownField",{path:w,key:E}))}z(typeof s=="string"&&new Blob([s]).size<=32768,e("tooLarge"));let n=jn(s,{schema:"core",strict:!0}),i=n.errors[0]||n.warnings[0];if(i)throw Error(i.linePos?.[0]?e("yamlLine",{line:i.linePos[0].line}):e("yamlError"));let a;try{a=n.toJS({maxAliasCount:0})}catch{throw Error(e("noAliases"))}t(a,e("configBlock"),["name","enabled","lights","knx","controls","brightness","power"]),z(!("enabled"in a)||typeof a.enabled=="boolean",e("enabledBoolean"));let{name:o,lights:l,knx:d={},controls:f,brightness:u,power:h=[]}=a;z(typeof o=="string"&&o.trim()&&[...o].length<=48,e("nameLength")),z(Array.isArray(l)&&l.length>=1,e("chooseBulbs")),z(l.every(Fn),e("lightFormat")),z(new Set(l).size===l.length,e("repeatedBulb")),t(d,"knx",["state","brightness_state","brightness_feedback"]),"brightness_feedback"in d&&(z(d.brightness_state,e("feedbackAddress")),z(["final","always"].includes(d.brightness_feedback),e("feedbackMode")));let m=new Set;function b(v,w){z(jo(v),e("invalidAddress",{key:w}));let A=v.split("/").map(Number).join("/");z(!m.has(A),e("addressUsed")+" · "+v),m.add(A)}z(Array.isArray(f),e("controlsList"));let x=new Map,g=Ds(e);for(let[v,w]of f.entries()){let A=e("controlIndex",{index:v+1});if(t(w,A,w?.entity!==void 0?["name","entity","event","action","hold"]:["name","address","action","dim"]),z(typeof w.name=="string"&&w.name.trim()&&[...w.name].length<=48,A+" · "+e("nameLength")),z(typeof w.action=="string"&&Object.hasOwn(g,w.action),A+" · "+e("badAction")),"entity"in w){let E=function(L){z(typeof L=="string"&&/^[\w.-]+$/.test(L),A+" · "+e("eventRequired"));let C=w.entity+" · "+L;z(!x.has(C),e("eventAssigned",{event:C,name:x.get(C)})),x.set(C,w.name)};if(z(w.action!=="on_off",A+" · "+e("actionHelp")),z(typeof w.entity=="string"&&/^event\.[a-z0-9_]+$/.test(w.entity),A+" · "+e("eventFormat")),E(w.event),"hold"in w){t(w.hold,A+" · dimming",["up","down","stop"]);for(let L of["up","down","stop"])E(w.hold[L])}}else b(w.address,A+" · "+e("address")),"dim"in w&&b(w.dim,A+" · dimming")}for(let v of["state","brightness_state"])v in d&&b(d[v],"knx."+v);if("brightness"in a){if(t(u,"brightness",["restore","offsets","travel_seconds"]),"restore"in u&&z(typeof u.restore=="boolean",e("restoreBoolean")),"offsets"in u){t(u.offsets,"brightness.offsets",l);for(let v of Object.values(u.offsets))z(Number.isInteger(v)&&Math.abs(v)<=100,e("offsetRange"))}"travel_seconds"in u&&z(Number.isInteger(u.travel_seconds)&&u.travel_seconds>=1&&u.travel_seconds<=12,e("durationRange"))}z(Array.isArray(h),e("powerList")),z(!a.enabled||h.length<=1,e("onePower"));let y=new Set;for(let[v,w]of h.entries()){let A=e("powerIndex",{index:v+1});t(w,A,["switch","state","entity","keep_on"]),"entity"in w?(z(!("switch"in w||"state"in w),A+" · "+e("chooseSupply")),z(typeof w.entity=="string"&&/^(switch|light)\.[a-z0-9_]+$/.test(w.entity),A+" · "+e("supplyFormat")),z(!l.includes(w.entity),e("selfPower")),z(!y.has(w.entity),e("duplicatePower")+" · "+w.entity),y.add(w.entity)):(b(w.switch,A+" · "+e("command")),"state"in w&&b(w.state,A+" · "+e("state"))),z(typeof w.keep_on=="boolean",A+" · "+e("keepBoolean"))}return a.power=h,{doc:n,model:a}}var Pt=s=>s.lights.map(e=>s.brightness?.offsets?.[e]??0);function qn(s,e){let t=Pt(e),n=Math.max(...t),i=Math.min(...t),a=Math.round(s*(100+n-i)/100)-n;return t.map(o=>Math.max(0,Math.min(100,a+o)))}function Kn(s,e){try{return Bs(s).model.name.trim()}catch{return e}}function zn(s,{text:e,revision:t}){return{id:s,name:Kn(e,s+".yaml"),revision:t,saved:e,txt:e,good:"",logs:[],supply:!0,on:!0,level:65}}function Hn(s,e){let t=s[e];t.revision?s[e]=zn(t.id,{text:t.saved,revision:t.revision}):s.splice(e,1)}function ma(s,e,t){let n=Array.isArray(e)?e:e.split(".").map(i=>/^\d+$/.test(i)?Number(i):i);if(t!==void 0){s.setIn(n,t);return}if(s.hasIn(n)){s.deleteIn(n);for(let i=n.length-1;i>0;i--){let a=n.slice(0,i);s.getIn(a)?.items?.length===0&&s.deleteIn(a)}}}var ga=`<ha-top-app-bar-fixed id="sl-ha">
  <div slot="title">Smart Lights</div>
  <div class="points" slot="actionItems" hidden></div>
  <ha-icon-button slot="actionItems" data-a="new" hidden>
    <ha-icon icon="mdi:plus"></ha-icon>
  </ha-icon-button>
  <ha-icon-button slot="actionItems" data-a="reload">
    <ha-icon icon="mdi:refresh"></ha-icon>
  </ha-icon-button>
  <div class="notice" role="alert"></div>
  <div class="columns">
    <ha-card class="pane" role="region">
      <div class="heading"></div>
      <div class="settings"></div>
      <div class="issue" role="alert" hidden></div>
      <footer></footer>
    </ha-card>
    <aside></aside>
  </div>
</ha-top-app-bar-fixed>
<style>
  :host {
    display: block;
    height: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
    container-type: inline-size;
    background: var(--primary-background-color);
  }
  /* ha-panel-custom already applies the device safe area to this panel. */
  #sl-ha {
    height: 100%;
    --safe-area-inset-top: 0px;
    --safe-area-inset-right: 0px;
    --safe-area-inset-bottom: 0px;
    --safe-area-inset-left: 0px;
    --ink: var(--primary-text-color);
    --dim: var(--secondary-text-color);
    --paper: var(--card-background-color);
    --base: var(--primary-background-color);
    --field: var(--input-fill-color, var(--secondary-background-color));
    --lines: var(--divider-color);
    --blue: var(--primary-color);
    --fill: var(--primary-color);
    --onfill: var(--text-primary-color);
    --tint: color-mix(in srgb, var(--primary-color) 12%, var(--paper));
    --live: var(--success-color);
    --bad: var(--error-color);
    --amber: var(--warning-color);
    --gap: var(--ha-space-4);
    --pad: var(--ha-space-4);
  }
  #sl-ha .columns {
    color: var(--ink);
    font-size: var(--ha-font-size-m);
    font-variant-numeric: tabular-nums;
    line-height: var(--ha-line-height-normal, 1.4);
  }
  #sl-ha * {
    box-sizing: border-box;
    min-width: 0;
  }
  #sl-ha :is(h2, h3, p) {
    margin: 0;
    color: inherit;
    line-height: 1.35;
    letter-spacing: normal;
  }
  #sl-ha h2,
  #sl-ha h3,
  #sl-ha strong {
    font-weight: var(--ha-font-weight-medium);
  }
  #sl-ha h2 {
    font-size: var(--ha-font-size-l);
  }
  #sl-ha h3 {
    font-size: var(--ha-font-size-m);
  }
  #sl-ha :is(button, input, select, textarea) {
    font: inherit;
    color: inherit;
    border: 0;
    box-shadow: none;
    background: none;
    border-radius: 0;
    margin: 0;
    padding: 0;
    max-width: 100%;
    height: auto;
  }
  #sl-ha button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 38px;
    border-radius: 24px;
    padding: 7px 13px;
    color: var(--blue);
    font-weight: var(--ha-font-weight-medium);
    line-height: 1.27;
    white-space: normal;
  }
  #sl-ha button:enabled:hover {
    background: var(--tint);
  }
  #sl-ha button:enabled:active {
    filter: brightness(0.92);
  }
  #sl-ha button:disabled {
    opacity: 0.52;
  }
  #sl-ha button.soft {
    background: var(--tint);
  }
  #sl-ha button.soft:hover {
    filter: brightness(0.95);
  }
  #sl-ha button.compact {
    font-size: 13px;
    padding: 5px 10px;
    min-height: 34px;
  }
  #sl-ha svg {
    display: block;
    flex-shrink: 0;
  }
  #sl-ha .symbol {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
  #sl-ha :is(.line, .heading, footer, .fold, .switchRow, .summary) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  #sl-ha .spread,
  #sl-ha .heading,
  #sl-ha footer,
  #sl-ha .switchRow {
    justify-content: space-between;
  }
  #sl-ha .columns {
    display: grid;
    grid-template-columns: 1.14fr 1fr;
    gap: var(--gap);
    align-items: start;
    padding: var(--gap);
  }
  #sl-ha .pane {
    display: block;
    overflow: clip;
  }
  #sl-ha ha-card:not(:defined) {
    background: var(--ha-card-background, var(--paper));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--lines));
    border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg));
    box-shadow: var(--ha-card-box-shadow);
  }
  #sl-ha .heading {
    flex-wrap: wrap;
    padding: 13px var(--pad) 10px;
  }
  #sl-ha .block {
    padding: var(--gap) var(--pad);
    border-top: 1px solid var(--lines);
  }
  #sl-ha .settings > .block:first-child {
    border-top: none;
    padding-top: 4px;
  }
  #sl-ha .stack {
    display: grid;
    gap: 11px;
  }
  #sl-ha .dual {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  #sl-ha .dual.wide {
    grid-template-columns: 0.86fr 1.14fr;
  }
  #sl-ha .small,
  #sl-ha small {
    font-size: 12.5px;
    line-height: 1.42;
    color: var(--dim);
    display: block;
    overflow-wrap: anywhere;
  }
  #sl-ha .bubble {
    display: grid;
    place-items: center;
    color: var(--blue);
    background: var(--tint);
    height: 36px;
    width: 36px;
    border-radius: 50%;
    flex: none;
  }
  #sl-ha .bubble.hot {
    background: light-dark(#fff0cc, #543b20);
    color: var(--amber);
  }
  #sl-ha .grow {
    flex: 1;
  }
  #sl-ha .field {
    display: block;
    position: relative;
    background: var(--field);
    border-radius: 7px 7px 2px 2px;
    border-bottom: 1px solid color-mix(in srgb, var(--dim) 70%, transparent);
    padding: 7px 12px 6px;
  }
  #sl-ha .field > span {
    display: block;
    color: var(--dim);
    font-size: 12px;
    line-height: 1.32;
  }
  #sl-ha .field:focus-within {
    box-shadow: inset 0 -2px var(--fill);
    border-color: var(--fill);
  }
  #sl-ha .field:focus-within > span {
    color: var(--blue);
  }
  #sl-ha .field:has([aria-invalid='true']) {
    border-color: var(--bad);
    box-shadow: inset 0 -1px var(--bad);
  }
  #sl-ha .field :is(input, select) {
    display: block;
    font-size: 15px;
    width: 100%;
    height: 25px;
    line-height: 25px;
    padding: 0;
    background: transparent;
  }
  #sl-ha .field select {
    appearance: none;
    padding-right: 15px;
    text-overflow: ellipsis;
  }
  #sl-ha .field option {
    background: var(--paper);
  }
  #sl-ha .field:has(select):after {
    content: '';
    position: absolute;
    right: 13px;
    top: 51%;
    border: 5px solid transparent;
    border-top-color: var(--dim);
    pointer-events: none;
  }
  #sl-ha .indicator {
    color: var(--blue);
  }
  #sl-ha .indicator.listening {
    color: var(--live);
  }
  #sl-ha .fold {
    width: 100%;
    padding: 13px var(--pad);
    border-radius: 0;
    border-top: 1px solid var(--lines);
    text-align: left;
    color: var(--ink);
    justify-content: flex-start;
    gap: 11px;
  }
  #sl-ha .fold .symbol {
    color: var(--dim);
  }
  #sl-ha .fold[aria-expanded='true'] {
    background: var(--field);
  }
  #sl-ha .fold small {
    font-weight: 400;
    margin-top: 3px;
  }
  #sl-ha .fold[aria-expanded='true'] > .symbol:last-child {
    transform: rotate(180deg);
  }
  #sl-ha .extra {
    padding: 12px var(--pad) 16px;
  }
  #sl-ha .switchRow {
    gap: 14px;
    min-height: 34px;
  }
  #sl-ha input[type='checkbox'] {
    appearance: none;
    display: block;
    width: 40px;
    height: 23px;
    border: 1px solid var(--dim);
    background: var(--field);
    border-radius: 18px;
    padding: 3px;
    flex: none;
  }
  #sl-ha input[type='checkbox']:before {
    content: '';
    display: block;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: var(--dim);
    transition: transform 0.15s;
  }
  #sl-ha input[type='checkbox']:checked {
    background: var(--fill);
    border-color: var(--fill);
  }
  #sl-ha input[type='checkbox']:checked:before {
    background: var(--onfill);
    transform: translateX(17px);
  }
  #sl-ha input[type='range'] {
    appearance: none;
    width: 100%;
    height: 28px;
    display: block;
    background: linear-gradient(to right, var(--fill) var(--p), var(--lines) var(--p)) no-repeat center/100%
      6px;
    accent-color: var(--fill);
  }
  #sl-ha input[type='range']::-webkit-slider-thumb {
    appearance: none;
    border-radius: 50%;
    width: 17px;
    height: 17px;
    background: var(--fill);
    box-shadow: 0 0 0 2px var(--paper);
  }
  #sl-ha input:disabled {
    opacity: 0.55;
  }
  #sl-ha footer {
    padding: 12px var(--pad);
    gap: 6px;
    border-top: 1px solid var(--lines);
    flex-wrap: wrap;
  }
  #sl-ha footer .line {
    gap: 4px;
    margin-left: auto;
  }
  #sl-ha .msg {
    color: var(--live);
    display: flex;
    align-items: center;
    font-size: 12.5px;
    gap: 5px;
  }
  #sl-ha .issue {
    padding: 10px var(--pad);
    background: color-mix(in srgb, var(--paper), var(--bad) 8%);
    font-size: 13px;
    color: var(--bad);
    overflow-wrap: anywhere;
  }
  #sl-ha .scene {
    display: block;
    width: 100%;
    height: auto;
  }
  #sl-ha .scene [data-glow] {
    transition: opacity 0.2s;
  }
  #sl-ha .preview {
    padding: var(--pad);
    display: grid;
    gap: 13px;
  }
  #sl-ha .preview h2 {
    overflow-wrap: anywhere;
  }
  #sl-ha .power {
    width: 42px;
    height: 42px;
    flex: none;
    border: 1px solid var(--lines);
    color: var(--dim);
    padding: 0;
  }
  #sl-ha .power[aria-pressed='true'] {
    color: var(--amber);
    background: light-dark(#fff0cc, #50351c);
    border-color: transparent;
  }
  #sl-ha .power .symbol {
    width: 23px;
    height: 23px;
  }
  #sl-ha .test {
    width: 100%;
    flex: 1;
    min-height: 42px;
    font-size: 13px;
    padding: 8px;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
  }
  #sl-ha .test .symbol {
    width: 18px;
  }
  #sl-ha .test:active {
    background: var(--fill);
    color: var(--onfill);
  }
  #sl-ha .reading {
    display: flex;
    align-items: center;
    gap: 8px;
    line-height: 1.4;
    font-size: 13px;
    overflow-wrap: anywhere;
  }
  #sl-ha .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex: none;
  }
  #sl-ha .out {
    font-weight: var(--ha-font-weight-medium);
    color: var(--blue);
  }
  #sl-ha .log {
    font-size: 13px;
    border-top: 1px solid var(--lines);
    padding: 12px var(--pad);
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  #sl-ha .log .headlog {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--dim);
  }
  #sl-ha .log .headlog .symbol {
    width: 18px;
  }
  #sl-ha .log p {
    margin-top: 5px;
  }
  #sl-ha .sim {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: var(--ha-font-weight-medium);
    color: var(--dim);
  }
  #sl-ha .sim:before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--live);
  }
  #sl-ha .code {
    display: grid;
    gap: 10px;
    padding: 4px var(--pad) 15px;
  }
  #sl-ha .code textarea {
    appearance: none;
    display: block;
    resize: vertical;
    border-radius: 8px;
    background: var(--field);
    border: 1px solid var(--lines);
    padding: 12px;
    width: 100%;
    font:
      13px/1.56 ui-monospace,
      SFMono-Regular,
      Consolas,
      monospace;
    min-height: 220px;
    tab-size: 2;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--ink);
  }
  #sl-ha .filename {
    font:
      12.5px/1.5 ui-monospace,
      SFMono-Regular,
      Consolas,
      monospace;
    overflow-wrap: anywhere;
  }
  #sl-ha .testnote {
    color: var(--blue);
    background: var(--tint);
    border-radius: 9px;
    padding: 10px;
    font-size: 13px;
  }
  #sl-ha .chart {
    display: block;
    width: 100%;
    color: var(--dim);
  }
  #sl-ha .hr {
    border-top: 1px solid var(--lines);
    padding-top: 12px;
  }
  #sl-ha .wrap {
    flex-wrap: wrap;
  }
  #sl-ha .touch {
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  #sl-ha .slim {
    padding-top: 10px;
    padding-bottom: 10px;
  }
  @container (max-width:830px) {
    #sl-ha .columns {
      --gap: 12px;
      --pad: 14px;
      grid-template-columns: 1.07fr 1fr;
    }
    #sl-ha .test .symbol {
      display: none;
    }
    #sl-ha button.test {
      font-size: 13px;
    }
    #sl-ha .heading h2 {
      font-size: 17px;
    }
  }
  @container (max-width:675px) {
    #sl-ha .columns {
      grid-template-columns: 1fr;
    }
    #sl-ha .heading {
      padding-top: 9px;
    }
    #sl-ha .test .symbol {
      display: block;
    }
    #sl-ha .scene {
      max-height: 225px;
      background: #23384d;
    }
    #sl-ha .field :is(input, select) {
      font-size: 16px;
    }
  }
  @container (max-width:500px) {
    #sl-ha .columns {
      padding: 8px;
      --pad: 12px;
    }
    #sl-ha .fold {
      padding-block: 11px;
    }
    #sl-ha .field select {
      font-size: 15px;
    }
  }
  @container (max-width:385px) {
    #sl-ha .dual,
    #sl-ha .dual.wide {
      grid-template-columns: 1fr;
    }
    #sl-ha .test .symbol {
      display: none;
    }
    #sl-ha .line {
      gap: 7px;
    }
    #sl-ha .heading h2 {
      font-size: 16px;
    }
    #sl-ha .field {
      padding-inline: 9px;
    }
  }
  @media (pointer: coarse) {
    #sl-ha button,
    #sl-ha button.compact,
    #sl-ha .switchRow {
      min-height: 44px;
    }
  }
  #sl-ha [hidden] {
    display: none !important;
  }
  #sl-ha .round {
    border-radius: 50%;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    color: var(--dim);
    padding: 0;
  }
  #sl-ha .round:hover {
    color: var(--bad);
    background: var(--field);
  }
  #sl-ha .lampRow {
    gap: 9px;
  }
  #sl-ha .lamps {
    gap: 8px;
  }
  #sl-ha .offset .grow,
  #sl-ha .switchRow > span,
  #sl-ha button {
    overflow-wrap: anywhere;
  }
  #sl-ha .offset .out {
    flex-shrink: 0;
  }
  #sl-ha .offset input[type='range'] {
    background:
      linear-gradient(var(--dim), var(--dim)) center/2px 12px no-repeat,
      linear-gradient(
          to right,
          var(--lines) min(var(--p), 50%),
          var(--inkbar) min(var(--p), 50%),
          var(--inkbar) max(var(--p), 50%),
          var(--lines) max(var(--p), 50%)
        )
        center/100% 5px no-repeat;
  }
  #sl-ha .offset input[type='range']::-webkit-slider-thumb {
    background: var(--inkbar);
  }
  #sl-ha .offset input[type='range']::-moz-range-thumb {
    background: var(--inkbar);
  }
  #sl-ha .levels {
    gap: 5px;
  }
  #sl-ha .addError {
    color: var(--bad);
  }
  #sl-ha .chart {
    max-height: 180px;
  }
  #sl-ha .testnote span {
    font-size: 13px;
  }
  #sl-ha .field + button.compact {
    flex-shrink: 0;
  }
  #sl-ha .heading {
    flex-wrap: wrap;
  }
  #sl-ha .pane:has(.customLamp) .adder {
    padding-block-end: 3px;
  }
  #sl-ha .controls {
    gap: 6px;
    padding-block: 9px;
  }
  #sl-ha .ctrl + .ctrl {
    border-top: 1px solid var(--lines);
  }
  #sl-ha .ctrlHead {
    padding: 10px 0;
    width: 100%;
    border-radius: 8px;
    justify-content: flex-start;
    gap: 11px;
    text-align: left;
    color: var(--ink);
    font-weight: 400;
  }
  #sl-ha .ctrlHead strong,
  #sl-ha .unit strong {
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  #sl-ha .ctrlHead small {
    margin-top: 3px;
  }
  #sl-ha .ctrlHead > .symbol {
    color: var(--dim);
  }
  #sl-ha .bubble.wireless {
    background: light-dark(#e2f5ee, #163e35);
    color: var(--live);
  }
  #sl-ha button.danger {
    color: var(--bad);
  }
  #sl-ha .commandTests {
    gap: 12px;
  }
  #sl-ha .unit {
    gap: 8px;
  }
  #sl-ha .unit + .unit {
    border-top: 1px solid var(--lines);
    padding-top: 12px;
  }
  #sl-ha .unit .bubble {
    width: 26px;
    height: 26px;
  }
  #sl-ha .unit .bubble .symbol {
    width: 17px;
    height: 17px;
  }
  #sl-ha .unit .line {
    flex-wrap: wrap;
    gap: 7px;
  }
  #sl-ha .unit .line strong {
    min-width: 100px;
  }
  #sl-ha .unit .step {
    flex: none;
    padding: 0;
    width: 42px;
    height: 42px;
  }
  #sl-ha .unit .test {
    min-width: 107px;
  }
  #sl-ha .unit .step:active {
    background: var(--fill);
    color: var(--onfill);
  }
  #sl-ha .log p {
    margin-block: 4px;
  }
  #sl-ha .testnote strong {
    overflow-wrap: anywhere;
  }
  @media (pointer: coarse) {
    #sl-ha .unit .step {
      width: 44px;
      height: 44px;
    }
  }
  #sl-ha .supplyGroup {
    padding-top: 16px;
    gap: 4px;
  }
  #sl-ha .supplyGroup .ctrlHead {
    padding-bottom: 8px;
  }
  #sl-ha .supplyGroup .offer {
    font-size: 13px;
    width: 100%;
    margin-bottom: 5px;
    text-align: left;
    background: var(--tint);
    border-radius: 11px;
    padding: 11px;
    gap: 10px;
  }
  #sl-ha .supplyGroup .offer small {
    color: var(--blue);
    font-weight: 400;
    margin-top: 3px;
  }
  #sl-ha .projectMark,
  #sl-ha .demoMark {
    font-size: 11.5px;
    font-weight: var(--ha-font-weight-medium);
    display: flex;
    align-items: center;
    gap: 5px;
    border-radius: 6px;
    padding: 4px 7px;
    background: var(--field);
    color: var(--dim);
    flex-shrink: 0;
  }
  #sl-ha .projectMark {
    color: var(--blue);
    background: var(--tint);
  }
  #sl-ha .projectMark .symbol {
    width: 14px;
    height: 14px;
  }
  #sl-ha .sourceForm {
    gap: 15px;
    padding-bottom: 18px;
  }
  #sl-ha .fileOptions {
    padding-block: 0;
  }
  #sl-ha .fileOptions summary {
    color: var(--blue);
    padding-block: 13px;
    cursor: pointer;
    font-weight: 500;
  }
  #sl-ha .fileOptions .stack {
    padding-bottom: 16px;
  }
  #sl-ha .methods {
    display: flex;
    gap: 3px;
    background: var(--field);
    padding: 4px;
    border-radius: 24px;
  }
  #sl-ha .methods button {
    font-size: 13px;
    font-weight: 500;
    flex: 1 1 auto;
    padding: 6px;
    min-height: 36px;
    color: var(--dim);
  }
  #sl-ha .methods button[aria-pressed='true'] {
    color: var(--blue);
    background: var(--paper);
    box-shadow: 0 1px 4px light-dark(#20456822, #050a1288);
    font-weight: var(--ha-font-weight-medium);
  }
  #sl-ha .methods .symbol {
    width: 17px;
    height: 17px;
  }
  #sl-ha .activeGroup {
    gap: 12px;
    padding-block: 3px;
  }
  #sl-ha .activeGroup strong {
    font-size: 16px;
  }
  #sl-ha .activeGroup small,
  #sl-ha .pickRow small {
    margin-top: 3px;
  }
  #sl-ha .activeGroup .bubble {
    width: 40px;
    height: 40px;
  }
  #sl-ha .activeGroup button {
    flex-shrink: 0;
  }
  #sl-ha .mapping {
    padding-block: 7px;
    border-block: 1px solid var(--lines);
  }
  #sl-ha .mapping .more {
    padding-right: 0;
    font-size: 12.5px;
    gap: 3px;
  }
  #sl-ha .more .symbol {
    height: 17px;
    width: 17px;
  }
  #sl-ha .more[aria-expanded='true'] .symbol {
    transform: rotate(180deg);
  }
  #sl-ha .matchRow {
    display: grid;
    grid-template-columns: 31% 1fr;
    gap: 9px;
    align-items: baseline;
    padding: 7px 0;
    font-size: 13.5px;
    overflow-wrap: anywhere;
  }
  #sl-ha .matchRow > span {
    color: var(--dim);
    font-size: 13px;
  }
  #sl-ha .matchRow > div {
    text-align: right;
  }
  #sl-ha .matchRow small {
    font-size: 12px;
    margin-top: 3px;
  }
  #sl-ha .technical {
    font-size: 13px;
    border-top: 1px solid var(--lines);
    margin-top: 6px;
    padding: 10px 0 5px;
  }
  #sl-ha .technical div {
    margin-top: 3px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  #sl-ha .knxNote {
    align-items: flex-start;
    color: var(--blue);
    background: var(--tint);
    padding: 11px 12px;
    border-radius: 9px;
    font-size: 13px;
    overflow-wrap: anywhere;
  }
  #sl-ha .knxNote.warn {
    color: light-dark(#8a510c, #ffcc85);
    background: light-dark(#fff3dc, #49321e);
  }
  #sl-ha .knxNote .symbol {
    width: 18px;
    height: 18px;
  }
  #sl-ha .searchField {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--dim);
    background: var(--field);
    border-radius: 24px;
    padding: 0 15px;
  }
  #sl-ha .searchField input {
    line-height: 1.4;
    color: var(--ink);
    height: 44px;
    font-size: 14px;
    flex: 1;
    appearance: none;
  }
  #sl-ha .searchField input::placeholder,
  #sl-ha .sourceForm .field input::placeholder {
    color: var(--dim);
    opacity: 1;
  }
  #sl-ha .projectName {
    gap: 7px;
  }
  #sl-ha .projectName .symbol {
    color: var(--blue);
  }
  #sl-ha .projectName small {
    margin-left: auto;
  }
  #sl-ha button.pickRow {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    text-align: left;
    color: var(--ink);
    border-radius: 10px;
    padding: 13px 10px;
    font-weight: 400;
  }
  #sl-ha button.pickRow[aria-pressed='true'] {
    background: var(--tint);
    color: var(--blue);
  }
  #sl-ha button.pickRow[aria-pressed='true'] .bubble {
    background: var(--paper);
  }
  #sl-ha button.pickRow:disabled {
    opacity: 1;
    color: var(--dim);
  }
  #sl-ha button.pickRow:disabled .bubble {
    color: var(--dim);
    background: var(--field);
  }
  #sl-ha button.pickRow:disabled > .symbol {
    visibility: hidden;
  }
  #sl-ha .pickRow > .symbol {
    width: 17px;
    height: 17px;
  }
  #sl-ha .nothing {
    padding-block: 12px;
  }
  #sl-ha .draftError:empty,
  #sl-ha .resolved:empty {
    display: none;
  }
  #sl-ha .draftError {
    color: var(--bad);
  }
  #sl-ha .resolved {
    color: var(--dim);
  }
  #sl-ha .detectedGroup {
    color: var(--live);
    border-bottom: 1px solid var(--lines);
    padding-bottom: 12px;
  }
  #sl-ha .listening {
    gap: 16px;
    padding: 4px 0 8px;
  }
  #sl-ha .sourceForm .switchRow > span > small {
    margin-top: 3px;
  }
  #sl-ha .sourceForm .field + small {
    margin-top: -6px;
  }
  @container (min-width:676px) and (max-width:820px) {
    #sl-ha .methods button {
      font-size: 12.5px;
      gap: 5px;
      padding-inline: 4px;
    }
    #sl-ha .activeGroup strong {
      font-size: 15px;
    }
  }
  @container (max-width:410px) {
    #sl-ha .methods button {
      font-size: 13px;
      gap: 0;
      padding: 5px 3px;
    }
    #sl-ha .methods .symbol,
    #sl-ha .projectMark .symbol {
      display: none;
    }
    #sl-ha .activeGroup .bubble {
      width: 32px;
      height: 32px;
    }
    #sl-ha .activeGroup strong {
      font-size: 14px;
    }
    #sl-ha .activeGroup,
    #sl-ha .controls .ctrlHead {
      gap: 7px;
    }
    #sl-ha .matchRow {
      font-size: 13px;
      grid-template-columns: 29% 1fr;
    }
    #sl-ha .matchRow > span {
      font-size: 12.5px;
    }
    #sl-ha button.pickRow {
      padding-inline: 6px;
      gap: 8px;
    }
    #sl-ha .projectName {
      gap: 6px;
      flex-wrap: wrap;
    }
  }
  @media (pointer: coarse) {
    #sl-ha .methods button {
      min-height: 44px;
    }
    #sl-ha .sourceForm :is(input[type='text'], input[type='search'], select) {
      font-size: 16px;
    }
  }
</style>
<style>
  #sl-ha :is(.columns, .notice) {
    max-width: 1220px;
    margin-inline: auto;
  }
  #sl-ha :is(button, select, summary, input[type='checkbox'], input[type='range']) {
    cursor: pointer;
  }
  #sl-ha .points[slot] {
    max-width: min(30cqi, 18rem);
  }
  #sl-ha .points:not([slot]) {
    max-width: 1220px;
    margin-inline: auto;
    padding: var(--gap) var(--gap) 0;
  }
  #sl-ha .points select {
    color: inherit;
    font: inherit;
    text-overflow: ellipsis;
    cursor: pointer;
    padding: var(--ha-space-2);
  }
  #sl-ha .points select option {
    color: var(--ink);
    background-color: var(--paper);
  }
  #sl-ha .notice {
    padding: 10px 20px;
    overflow-wrap: anywhere;
    color: var(--bad);
    background: var(--paper);
  }
  #sl-ha .notice:empty {
    display: none;
  }
  #sl-ha .matches {
    max-height: 430px;
    overflow-y: auto;
  }
  #sl-ha .columns.single {
    grid-template-columns: minmax(0, 600px);
    justify-content: center;
  }
  #sl-ha .sourceForm .stack {
    gap: 12px;
  }
  #sl-ha .confirm {
    padding: 12px;
    color: var(--bad);
  }
</style>
`;function js(s,e,t,n=Je){let i=e.trim();if(i){let l=i.replace(/\.yaml$/i,"");if(!/^[a-z0-9][a-z0-9_]{0,62}$/.test(l))throw Error(n("filenameFormat"));if(t.has(l))throw Error(n("fileExists",{file:l+".yaml"}));return l}let a=s.normalize("NFKD").toLowerCase().replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g,"_").slice(0,63).replace(/^_+|_+$/g,"")||n("fallbackId"),o=a;for(let l=2;t.has(o);l++){let d="_"+l;o=a.slice(0,63-d.length).replace(/_+$/,"")+d}return o}var Fo={back:"M20 12H4m7-7-7 7 7 7",next:"m9 6 6 6-6 6",find:"M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",link:"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",tree:"M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4M6 16v-4h12v4",info:"M12 17v-6m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 5v6m4-6v6",wall:"M4 3h16v18H4zM8 7h8v10H8zm3 7h2",remote:"M9 2h6q3 0 3 3v14q0 3-3 3H9q-3 0-3-3V5q0-3 3-3Zm5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-4 6h4m-4 3h4",desk:"M4 20h8M8 20l-4-9 7-6M9 5l3-3 6 3-6 7-3-7ZM15 10l2 2m1-5 3 1m-9 5 1 3",kitchen:"M12 2v5M4 16h16l-2-5c-2-5-10-5-12 0l-2 5ZM10 19q2 3 4 0",bulb:"M9 17h6m-5 4h4M8 14a7 7 0 1 1 8 0l-1 3H9l-1-3",yaml:"m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16",form:"M3 5h18M3 12h18M3 19h18M7 3v4m9 3v4M9 17v4",cmd:"M9 11V5a2 2 0 0 1 4 0v7l3-1 4 2v4l-2 5H9l-5-7q0-2 2-2l3 2v-4M6 4Q5 7 6 9m10-5q1 3 0 5",radio:"M3 6q-5 6 0 12M7 9q-3 3 0 6M17 9q3 3 0 6M21 6q5 6 0 12M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",down:"m6 9 6 6 6-6",power:"M12 2v10M6 5a9 9 0 1 0 12 0",plug:"M8 3v5m8-5v5M5 8h14v3a7 7 0 1 1-14 0ZM12 18v4",check:"m4 12 5 5L20 6",log:"M3 11a9 9 0 1 1 3 8M3 5v6h6M12 7v5l3 2",minus:"M5 12h14",plus:"M5 12h14M12 5v14",copy:"M9 8h11v13H9zM15 5V2H4v13h2",sun:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",feedback:"M2 7h17m-4-4 4 4-4 4m7 6H5m4-4-4 4 4 4",chart:"M3 3v18h18M5 15l6-6 4 1 6-6M7 18l6-5 4 2 4-4"},R=s=>`<svg class="symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${Fo[s]}"/></svg>`,qo=`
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
<path d="M186 182v-22q0-13 12-13h57q12 0 12 13v22" fill="#172635"/><rect x="191" y="151" width="71" height="31" rx="10" fill="#3c5566"/>`,Ko=`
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
<path fill="#29404e" d="M105 181v-16q0-13 14-13h43q14 0 14 13v16zm119 0v-16q0-13 14-13h43q14 0 14 13v16Z"/>`;function ba(s){return`<svg class="scene" viewBox="0 0 400 181" aria-hidden="true">
<defs>
<linearGradient id="slwall" x2="0" y2="1"><stop stop-color="#324b61"/><stop offset="1" stop-color="#223447"/></linearGradient>
<linearGradient id="slsky" x2="0" y2="1"><stop stop-color="#253f6a"/><stop offset="1" stop-color="#879fbc"/></linearGradient>
<linearGradient id="slscreen" x2="0" y2="1"><stop stop-color="#5a92bd"/><stop offset=".65" stop-color="#f8ceac"/></linearGradient>
<radialGradient id="slglow"><stop stop-color="#ffdd86"/><stop offset=".55" stop-color="#ffb952" stop-opacity=".55"/><stop offset="1" stop-color="#ffc169" stop-opacity="0"/></radialGradient>
<radialGradient id="slup" cy="0" r=".72"><stop stop-color="#ffedb9"/><stop offset=".52" stop-color="#ffb558" stop-opacity=".6"/><stop offset="1" stop-color="#ffc47b" stop-opacity="0"/></radialGradient>
<linearGradient id="slbeam" x2="0" y2="1"><stop stop-color="#fff3ab" stop-opacity=".84"/><stop offset="1" stop-color="#fcb440" stop-opacity=".12"/></linearGradient>
</defs>
<rect width="400" height="181" fill="url(#slwall)"/>${s?Ko:qo}</svg>`}function ya(s,e,t,n){let i=Pt(s),a=Math.min(...i),o=Math.max(...i),l=100+o-a,d=e.on&&e.supply?e.level:0,f=qn(d,s),u=s.lights.map((h,m)=>{let b=(o-i[m])/l,x=(100+o-i[m])/l,g=t(h);return`<path d="M22 104H${22+248*b}L${22+248*x} 10H270" stroke="${g}" stroke-width="2.6" stroke-linejoin="round" fill="none" stroke-dasharray="${["none","6 3","2 3","10 3 2 3"][m%4]}"/><circle cx="${22+2.48*d}" cy="${104-.94*f[m]}" fill="${g}" stroke="var(--paper)" stroke-width="1.5" r="4.3"/>`}).join("");return`<svg class="chart" viewBox="0 0 292 128" role="img" aria-label="${n}">
<g stroke="var(--lines)" fill="none"><path d="M22 10H270M22 57H270M22 104H270M22 10V104M146 10V104M270 10V104"/></g>
<g fill="currentColor" font-size="11" text-anchor="middle"><text x="22" y="121">0%</text><text x="146" y="121">50%</text><text x="270" y="121">100%</text></g>
<path stroke="currentColor" opacity=".55" stroke-dasharray="3 3" d="M${22+2.48*d} 10v94"/>${u}</svg>`}function wa(s,e,t,n,i,a,o){let l=v=>s.querySelector(v),d=t.on&&t.supply,f=qn(d?t.level:0,e),u=v=>f[e.lights.indexOf(v)]??Math.round(f.reduce((w,A)=>w+A,0)/f.length),h={main:u(e.lights[0]),other:u(e.lights[1]),room:0};s.querySelectorAll("[data-glow]").forEach(v=>{v.style.opacity=Math.sqrt(h[v.dataset.glow]/100)}),l("#slstatus").textContent=t.supply?o(d?"lightOn":"lightOff"):o("noPower"),l(".power").setAttribute("aria-pressed",String(d));let m=l('[data-range="level"]');m.value=t.level,m.style.setProperty("--p",t.level+"%"),m.disabled=!t.supply,l('[data-val="level"]').textContent=t.level+"%",l("#slread").innerHTML=e.lights.map((v,w)=>`<div class="reading">${i(v)}<span class="grow">${T(n[v]||v)}</span><strong>${t.supply?f[w]?f[w]+"%":o("lightOff"):o("offline")}</strong></div>`).join("");let b=l('[data-key="supply"]');b&&(b.checked=t.supply);let x=e.knx||{},g=a&&x.brightness_feedback!=="always",y=[x.state?x.state+" → "+Number(d):"",x.brightness_state?x.brightness_state+(g?" · "+o("waitingFinal"):" → "+(d?t.level:0)+"%"):""].filter(Boolean).join(" · ");l(".log").innerHTML=`<div class="headlog">${R("log")} ${o("lastAction")}</div><p>${T(t.logs[0]||o("waitingCommand"))}</p>${y?"<small>"+o("feedbackLabel")+" · "+y+"</small>":""}${t.logs.length>1?`<details><summary class="small cursor-interaction">${o("history")}</summary>`+t.logs.slice(1).map(v=>'<p class="small">'+T(v)+"</p>").join("")+"</details>":""}`}var zo=/^(?:0|[1-9]\d?)\/[0-7]\/(?:0|[1-9]\d{0,2})$/,Sa=["address","dim","state","brightness_state"],Vn=s=>s.toLowerCase().replace(/[-_. ]+/g," ").trim();function Ho(s){let e=s.dpt;return typeof e=="string"?e:e?.main?e.main+"."+String(e.sub??0).padStart(3,"0"):""}function Uo(s){return Vn(s).replace(/\b(dim fb|dim state|brightness state|brightness status|dimming|status|feedback|switch|state|on off|sw|fb|dim)$/,"").trim()}function Un(s,e){let t=s.flags;return Array.isArray(t)?t.includes(e):!!t?.[e]}function Yn(s){let e=s.text?.match(/\[([IO]\d+)\]/i)?.[1]||s.name?.match(/^(\w+\[\d+\])/i)?.[1]||s.channel;return e?[s.device_address,e].join(" · "):null}function Dt(s){return s.length===1?s[0]:void 0}var va=/\b(FB|status|feedback|state)$/i,ka=/\b(alimentazione|power|supply)\b/i;function xa(s,e,t){s.has(e)||s.set(e,[]),s.get(e).push(t)}function Yo(s){let e=s?.communication_objects||{},t=s?.devices||{},n=Object.values(s?.group_addresses||{}).filter(f=>zo.test(f.address)).map(f=>{let u=(f.communication_object_ids||[]).map(x=>e[x]).filter(Boolean),h=u.filter(x=>Un(x,"transmit")),m=u.filter(x=>Un(x,"write")&&!Un(x,"transmit")),b=u.map(Yn).filter(Boolean);return{...f,name:f.name||f.address,dpt:Ho(f),tx:h,rx:m,keys:b,stem:Uo(f.name||f.address),all:u}}),i=n.filter(f=>f.dpt.startsWith("1.")||!f.dpt&&/\bSW$/i.test(f.name)),a=new Map,o=new Map;for(let f of n){o.set(f.address,f);for(let u of f.keys)xa(a,u,f)}let l=[];for(let f of i){if(va.test(f.name))continue;let u=f.tx.filter(L=>!/\[O\d+\]/i.test(L.text)&&!/^oIDO/i.test(L.name)),h=Dt(f.rx),m=f.all.length===0;if(!u.length&&!h&&!m||!u.length&&!/\b(SW|switch|on.off)$/i.test(f.name)&&!f.rx.length)continue;let b=new Set(f.keys.flatMap(L=>a.get(L)));for(let L of u)for(let C of L.group_address_links||[]){let P=o.get(C);P&&b.add(P)}let x=[...b].filter(L=>L!==f&&L.stem===f.stem),g=x.filter(L=>va.test(L.name)),y=Dt(g.filter(L=>L.dpt.startsWith("1."))),v=Dt(x.filter(L=>L.dpt==="3.007")),w=v&&Dt(g.filter(L=>L.dpt==="5.001")),A=f.name.replace(/\s+(sw|switch|on.off)$/i,""),E={id:f.address,address:f.address,label:A,unlinked:m,receivers:f.rx.length,meta:{address:f,state:y,dim:v,brightness_state:w}};u.length&&(E.inputs=u.map(L=>Yn(L)||L.device_address)),h&&(E.device=t[h.device_address]?.name,E.channel=Yn(h)||h.device_address,E.output=E.channel.split(" · ").at(-1));for(let L of Sa)E.meta[L]&&(E[L]=E.meta[L].address);l.push(E)}let d=new Map;for(let f of l)f.output&&!f.inputs&&ka.test(f.label)&&xa(d,Vn(f.label.replace(ka,"")),f);for(let f of l){if(!f.inputs||f.receivers)continue;let u=Dt(d.get(Vn(f.label))||[]);u&&(f.suggestion=u.id)}return l}function Gn(s){let e=Yo(s),t=new Map(e.map(o=>[o.address,o])),n=new Map;for(let o of e)for(let l of Sa){let d=o[l];d&&(n.has(d)?n.set(d,void 0):n.set(d,{group:o,role:l,name:o.meta[l].name}))}let i=o=>t.get(o),a=o=>n.get(o);return{title:s?.info?.name,byId:i,findGA:i,lookup:a,dpt:(o,l)=>o.meta[l]?.dpt||"–",candidates:o=>e.filter(l=>o?l.output||l.unlinked:l.inputs)}}function Aa(s,e){if(!e.trim())return!0;let t=[s.label,s.device,s.channel,...s.inputs||[]];for(let i of Object.values(s.meta))i&&t.push(i.address,i.name,i.dpt);let n=t.join(" ").toLowerCase();return e.trim().toLowerCase().split(/\s+/).every(i=>n.includes(i))}var Bt=(s,e=Je)=>s.inputs?.length===1?e("oneButton"):e("buttons",{count:s.inputs?.length}),Rs=(s,e=Je)=>(s.device||e("actuator"))+" · "+s.output;function Na(s,e,t){let n=e==="power",i=n?s.power[0]:s.controls[e],a=(n?i?.switch:i?.address)||"",o=t(a),l=s.knx||{},d=s.controls.findIndex(x=>{let g=t(x.address);return l.state?g?.state===l.state:l.brightness_state&&g?.brightness_state===l.brightness_state}),f=d>=0?d:s.controls.findIndex(x=>x.address),u=!n&&!!(l.state||l.brightness_state)&&e!==f,h=!n&&!u&&!!(l.state||l.brightness_state),m=!h||!o?.receivers&&(!l.state||l.state===o?.state)&&l.brightness_state===(i?.dim?o?.brightness_state:void 0),b=o&&!o.unlinked&&(n?o.output&&o.state===i?.state:o.inputs&&(!i?.dim||i.dim===o.dim)&&m);return{power:n,n:e,edit:!!i,kind:n?i?i.entity?"ha":"knx":"none":"knx",tab:!a||b?"ets":"manual",choose:!a,query:"",limit:50,advanced:!1,error:"",name:i?.name||"",action:i?.action||"on_off",address:a,dim:i?.dim||"",enableDim:!!i?.dim,feedback:h,state:n?i?.state||"":u?"":l.state||"",brightness_state:n||u?"":l.brightness_state||"",brightness_feedback:l.brightness_feedback||"final",otherFeedback:u,keep_on:i?.keep_on??!0,entity:i?.entity||"",source:b?o.id:"",capture:null}}function Fs(s,e,t){let n=t.controls[s.n];s.feedbackEdited=!1,s.power||(e.address===n?.address?(s.name=n.name,s.action=n.action,s.enableDim=!!n.dim&&!!e.dim,s.feedback=!s.otherFeedback&&!e.receivers&&!!(e.state&&t.knx?.state===e.state||e.brightness_state&&t.knx?.brightness_state===e.brightness_state)):(s.name=[...e.label].slice(0,48).join(""),s.action="on_off",s.enableDim=!!e.dim,s.feedback=!1),s.dim=e.dim||"",s.brightness_state=s.feedback?t.knx.brightness_state||"":e.brightness_state||""),s.address=e.address,s.state=e.state||"",!s.power&&e.address===n?.address&&s.feedback&&!t.knx?.state&&(s.state=""),s.choose=!1,s.query="",s.advanced=!1,s.error=""}function La(s,e,t,n,i){let a=e.filter(l=>Aa(l,s.query)),o=a.slice(0,s.limit).map(l=>{let d=s.address===l.address,f=t(l),u=l.unlinked?i("unlinked")+" · "+l.address:s.power?Rs(l,i)+(l.inputs?" · "+i("sharedControl"):l===n?" · "+i("suggestedForFixture"):" · "+i("dedicatedOutput")):Bt(l,i)+(l.dim?" · "+i("switchingDimming"):" · "+i("switchLight"))+(l.output?" · "+i("relayOutput",{output:l.output}):""),h=s.power?"plug":"wall";return H("ets-pick-"+l.id,`<span class="bubble">${R(h)}</span><span class="grow"><strong>${T(l.label)}</strong><small>${T(u)}</small>${f?"<small>"+T(f)+"</small>":""}</span>`+R(d?"check":"next"),"pickRow",`aria-pressed="${d}" ${f||l.unlinked?"disabled":""}`)}).join("");return a.length>s.limit?o+H("ets-more",i("moreResults",{count:a.length-s.limit}),"soft"):o||`<small class="nothing">${i("noMatches")}</small>`}var Wn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){this.start()}disconnectedCallback(){this.dispose?.(),this.dispose=null,this.changeLanguage=null}set hass(e){this.api=e;let t=ua(e);this.language!==t&&(this.language=t,this.changeLanguage?.()),this.style.colorScheme=e.themes?.darkMode?"dark":"light",this.start()}set narrow(e){this._narrow=e;let t=this.shadowRoot.querySelector("ha-top-app-bar-fixed");if(!t)return;t.toggleAttribute("narrow",e);let n=t.querySelector(".points");e?n.removeAttribute("slot"):n.slot="actionItems"}start(){!this.isConnected||!this.api||this.dispose||(this.dispose=Vo(this))}};customElements.get("smart-lights-panel")||customElements.define("smart-lights-panel",Wn);function Vo(s){let e=Ps(s.language),t=Ds(e),n=r=>Bs(r,e),i=r=>ha(r,s.language),a=new AbortController,o=a.signal,l=r=>s.api.callWS({type:"smart_lights/config",...r}),d=s.shadowRoot;customElements.get("ha-top-app-bar-fixed")||s.closest("partial-panel-resolver")?.createLoadingScreen?.(),d.innerHTML=ga,s.narrow=s._narrow??!1;let f=d.getElementById("sl-ha"),u=r=>f.querySelector(r),h=r=>f.querySelectorAll(r),m=u(".notice"),b={},x={},g={},y=[],v=0,w=[],A=!1,E=!1,L=new Set,C="",P="",$,U=!1,S,N,q,Q=!1,ft=!1,jt="",{title:Rt,findGA:ie,byId:Ft,lookup:qs,dpt:Ks,candidates:Xn}=Gn(null),dt,zs=!1,qt=null;function Jn(){for(let r of[b,x,g])for(let c of Object.keys(r))delete r[c];for(let[r,c]of Object.entries(s.api.states)){if(w.includes(r))continue;let p=(c.attributes.friendly_name||r)+" · "+r;r.startsWith("event.")&&(x[r]=p),r.startsWith("light.")&&(b[r]=p),/^(light|switch)\./.test(r)&&(g[r]=p)}}async function Ea(){let r;try{if(s.api.config?.components&&!s.api.config.components.includes("knx"))throw Error();r=await s.api.callWS({type:"knx/get_knx_project"}),jt=r?.group_addresses?"":"importProject"}catch{jt="projectUnavailable"}({title:Rt,findGA:ie,byId:Ft,lookup:qs,dpt:Ks,candidates:Xn}=Gn(r))}let Hs;function Qn(){m.textContent=Hs?e("notApplied")+" "+i(Hs):""}function Zn(r,c){w=r.virtual,Jn(),y=Object.entries(r.files).map(([p,k])=>zn(p,k)),v=Math.max(0,y.findIndex(p=>p.id===c)),Hs=r.error_details||r.error,Qn(),Q=!y.length,S=null,E=!1,M=null,A=!1,L.clear(),Ne=!1,ae()}async function ei(){if(ti()&&!window.confirm(e("discardReload")))return;let r=S?.id;try{ft=!0,f.inert=!0;let[c]=await Promise.all([l({}),Ea()]);C="",Zn(c,r)}catch(c){m.textContent=i(c)}finally{ft=!1,f.inert=!1}}function ti(){return Q?Array.from(h(".settings input, .settings select, .settings textarea")).some(r=>r.value):!!(S&&(S.saved!==S.txt||!S.revision))||!!M}function Kt(){u('[data-a="new"]').hidden=Q;let r=u(".points");if(r.hidden=!y.length,!y.length){r.replaceChildren();return}let c=new Map,p=y.map((k,O)=>{let I=(c.get(k.name)||0)+1;c.set(k.name,I);let K=I===1?k.name:k.name+" ("+I+")";return{value:String(O),label:K}});if(customElements.get("ha-select")){let k=document.createElement("ha-select");k.setAttribute("aria-label",e("fixture")),k.options=p,k.value=String(v),k.addEventListener("selected",O=>Vs(Number(O.detail.value))),r.replaceChildren(k)}else{let k=document.createElement("select");k.setAttribute("aria-label",e("fixture")),k.dataset.key="file";for(let{value:O,label:I}of p)k.add(new Option(I,O));k.value=String(v),r.replaceChildren(k)}}function Oa(){u(".heading").innerHTML=`<h2>${e("newFixture")}</h2>`+Ae("import",e("pasteYaml"),"code-tags"),u(".settings").innerHTML='<div class="block stack sourceForm startFields">'+Le(e("fixtureName"),"label","",e("fixtureExample"))+ee(e("firstBulb"),"first",{"":e("chooseEntity"),...b},"")+`<small>${e("startsDisabled")}</small></div><div class="code paste" hidden><textarea rows="12" aria-label="${e("yamlImport")}" placeholder="${e("pasteHere")}" spellcheck="false"></textarea><small>${e("reviewBeforeSaving")}</small></div><details class="block sourceForm fileOptions"><summary>${e("advanced")}</summary><div class="stack"><label class="field"><span>${e("yamlFileName")}</span><input type="text" data-draft="slug" placeholder="${e("automatic")}" autocomplete="off" autocapitalize="off" spellcheck="false"></label><small>${e("filenameHelp")}</small></div></details>`,u("aside").innerHTML="",u("footer").innerHTML='<div class="line">'+(y.length?Ae("back",e("cancel")):"")+Ut("create",e("configure"))+"</div>",u(".issue").hidden=!0}function Us(){return new Set(y.filter(r=>r.revision).map(r=>r.id))}function Ys(){let r=u(".paste").hidden?u("[data-draft=label]").value.trim():Kn(u(".paste textarea").value,"");u("[data-draft=slug]").placeholder=r?js(r,"",Us(),e)+".yaml":e("automatic")}function Ma(){let r=!u(".paste").hidden,c=u("[data-draft=label]").value.trim(),p=u("[data-key=first]").value,k=u("[data-draft=slug]"),O=k.value.trim(),I;try{if(!r&&(!c||[...c].length>48))throw Error(e("nameLength"));if(!r&&!p)throw Error(e("firstRequired"));let K=r?u(".paste textarea").value:Rn({name:c,enabled:!1,lights:[p],controls:[],power:[]});I=n(K).model.name.trim();let oe=js(I,O,Us(),e);v=y.length,y.push({id:oe,name:I,override:O,revision:"",saved:"",txt:K,good:K,on:!0,level:65,supply:!0,logs:[]})}catch(K){u(".issue").hidden=!1,u(".issue").textContent=K.message,I&&O&&(u(".fileOptions").open=!0,k.focus());return}Q=!1,A=!1,ae()}function Vs(r,c=!1){if(ti()&&!window.confirm(e("discardChanges"))){Kt();return}S&&(S.txt!==S.saved||!S.revision)&&Hn(y,v),r>=y.length&&(r=0),v=r,Q=c||!y.length,A=!1,M=null,C="",E=!1,L.clear(),Ne=!1,S=null,Jn(),ae()}async function $a(r=!1){if(!(!S||ft||M||!r&&P)&&!(r&&!window.confirm(e("deleteConfirm",{file:S.id+".yaml"})))){if(!r&&N.enabled){let c=!1;try{c=n(S.saved).model.enabled}catch{}if(!c&&!window.confirm(e("enableConfirm")))return}try{ft=!0,f.inert=!0;let c=await l({op:r?"delete":"save",slug:S.id,revision:S.revision,...r?{}:{text:S.txt}});C=r?e("deleted"):c.error?e("savedPending"):e("saved"),Zn(c,S.id)}catch(c){u(".issue").textContent=i(c),u(".issue").hidden=!1}finally{ft=!1,f.inert=!1}}}function zt(){S=y[v];try{({doc:q,model:N}=n(S.txt)),S.good=S.txt,P="",S.name!==N.name.trim()&&(S.name=N.name.trim(),!S.revision&&!S.override&&(S.id=js(S.name,"",Us(),e)),Kt())}catch(r){P=r.message,S.good?{doc:q,model:N}=n(S.good):(N=null,q=null)}}function Ht(){dt&&(Promise.resolve(dt()).catch(()=>{}),dt=null)}function _a(r){if(!Qe()||!/^incoming$/i.test(r.direction)||r.telegramtype!=="GroupValueWrite")return;let c=qs(r.destination),p=c?.group,k=c?.role;if(p&&!p.unlinked&&(M.power?p.output&&["address","state"].includes(k):p.inputs&&["address","dim"].includes(k)))M.source=p.id,M.capture=k,Fs(M,p,N),k==="dim"&&(M.enableDim=!0,M.dim=p.dim),M.error=Jt(p);else{if(typeof r.payload!="number"||r.payload<0||r.payload>15||c||r.dpt_main&&![1,3].includes(r.dpt_main)||M.power&&(r.dpt_main===3||r.payload>1))return;qt={ga:r.destination,dim:r.dpt_main===3||r.payload>1},M.capture="unmapped"}He()}async function Ca(){if(!(!Qe()||dt||zs||o.aborted)){zs=!0;try{if(s.api.config?.components&&!s.api.config.components.includes("knx"))throw Error();dt=await s.api.connection.subscribeMessage(_a,{type:"knx/subscribe_telegrams"}),(!Qe()||o.aborted)&&Ht()}catch{Qe()&&u(".draftError")&&(u(".draftError").textContent=e("listenError"))}finally{zs=!1}}}function Ta(){let r=M,c=Ft(r.source);return r.capture==="unmapped"?ze(e("unmappedTelegram")+" · "+qt.ga)+H("ets-bind-address",e("useSwitch"),"soft")+(r.power?H("ets-bind-state",e("useState")):H("ets-bind-dim",e("useDim")))+H("ets-repeat",e("retry")):r.capture?`<div class="line detectedGroup">${R("check")}<div class="grow"><strong>${T(c.meta[r.capture].name)}</strong><small>${T(c[r.capture])} · DPT ${T(Ks(c,r.capture))}</small></div>${H("ets-repeat",e("retry"),"compact")}</div>`+ui(c):`<div class="listening line"><span class="bubble wireless">${R("radio")}</span><div class="grow"><strong>${e("listening")}</strong><small>${r.power?e("waitingRelay"):e("pressToListen")}</small></div></div>`+ze(e("listenHelp"))}let Ae=(r,c,p="")=>`<ha-button data-a="${r}" appearance="plain">${p?`<ha-icon slot="start" icon="mdi:${p}"></ha-icon>`:""}${c}</ha-button>`,Ut=(r,c,p=!1)=>`<ha-button data-a="${r}" ${p?"disabled":""}>${c}</ha-button>`,ut=(r,c,p)=>`<ha-icon-button data-a="${r}" label="${c}"><ha-icon icon="mdi:${p}"></ha-icon></ha-icon-button>`;function si(){return`<details class="fileOptions feedbackOptions"><summary>${e("advanced")}</summary><div class="stack"><div class="feedbackMode"></div><small>${e("feedbackHelp")}</small></div></details>`}function ni(){let r=u(".feedbackMode");if(!r)return;let c=e("brightnessFeedback"),p={final:e("final"),always:e("always")},k=(M||N.knx).brightness_feedback||"final";if(!customElements.get("ha-select")){r.innerHTML=ee(c,"knx.brightness_feedback",p,k);return}let O=document.createElement("ha-select");O.label=c,O.options=Object.entries(p).map(([I,K])=>({value:I,label:K})),O.value=k,O.addEventListener("selected",I=>{O.value=I.detail.value,ii(O.value)}),r.append(O)}function ii(r){if(M){M.brightness_feedback=r;return}W("knx.brightness_feedback",r==="always"?r:void 0),Ie(),pt()}function Ia(r,c,p,k=100,O=0,I="%"){return`<label><span class="line spread"><span>${r}</span><strong class="out" data-val="${c}">${p}${I}</strong></span><input class="cursor-interaction" type="range" min="${O}" max="${k}" data-range="${c}" value="${p}" style="--p:${(p-O)*100/(k-O)}%"></label>`}function W(r,c){ma(q,r,c)}function Ie(){let r=N;S.txt=String(q),zt(),!P&&Wt(N.power)!==Wt(r.power)&&(S.supply=!0),C=""}function Yt(r){S.logs.unshift(r),S.logs.length=Math.min(5,S.logs.length)}function pt(){u(".issue").hidden=!P,u(".issue").textContent=P,u('.heading [data-a="mode"]').disabled=!!P&&A,u("footer").innerHTML=`${S.revision?ut("delete",e("deleteFixture"),"delete-outline"):""}<span class="msg" role="status">${C?R("check")+T(C):S.saved!==S.txt?`<small>${e("unsaved")}</small>`:""}</span><div class="line">${S.txt!==S.saved?Ae("cancel",e("cancel")):""}${Ut("save",e("save"),P)}</div>`}function Vt(r,c,p,k,O){let I=L.has(r);return H("fold-"+r,R(c)+`<span class="grow">${p}<small>${T(k)}</small></span>`+R("down"),"fold",`aria-expanded="${I}"`)+(I?'<div class="stack extra">'+O+"</div>":"")}function Pa(){if(u(".heading").innerHTML=`<h2>${e(A?"yamlEditor":"configuration")}</h2>${Ae("mode",A?e("visual"):"YAML",A?"form-select":"code-tags")}`,A){u(".settings").innerHTML=`<div class="code"><div class="line spread wrap"><span class="filename">${T(S.id)}.yaml</span>${Ae("copy",e("copy"),"content-copy")}</div><textarea aria-label="${e("yamlConfiguration")}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" rows="${Math.max(11,S.txt.split(`
`).length)}"></textarea><small class="validation" role="status"></small></div>`,u("textarea").value=S.txt,mi();return}let r=N.knx||{},c=N.brightness||{},p=N.controls.some(Xt),k=!!(r.state||r.brightness_state),O=N.lights.length>1,I=N.lights.map((se,Pe)=>{let to={...b,[se]:b[se]||se},so=Object.fromEntries(Object.entries(to).filter(([on])=>on===se||!N.lights.includes(on)&&!N.power.some(no=>no.entity===on)));return`<div class="line lampRow">${O?Ws(se):""}${ee(e("bulb")+(O?" "+(Pe+1):""),"lights."+Pe,so,se)}${O?H("remove-"+Pe,R("minus"),"round",'aria-label="'+T(e("removeLight",{name:b[se]||se}))+'"'):""}</div>`}).join(""),K=`<div class="block stack">${Oe(e("enableFixture"),"enabled",!!N.enabled,N.enabled?e("enabledHelp"):e("disabledHelp"))}${Ve(e("name"),"name",N.name)}
 <div class="stack lamps">${I}</div>
 <div class="line spread"><small class="grow">${O?e("lightCount",{count:N.lights.length}):T(N.lights[0])}</small>${H("lamp",E?e("cancel"):R("plus")+e("addLight"),"compact")}</div>
 ${E?Da():""}</div>`,oe=O?Vt("curve","chart",e("distribution"),Xs(),`
 <div class="plot"></div>
 <div class="stack levels">${N.lights.map((se,Pe)=>Ba(se,Pe)).join("")}</div>
 <small>${e("offsetHelp")}</small>`):"",Ee=ee(e("travelTime"),"brightness.travel_seconds",Object.fromEntries(Array.from({length:12},(se,Pe)=>[Pe+1,Pe+1+" s"])),String(c.travel_seconds||4)),Ye=(p?Ee:"")+Oe(e("restore"),"brightness.restore",c.restore!==!1,e("restoreHelp")),an=Vt("dim","sun",e("brightness"),[p?(c.travel_seconds||4)+" s":e("appOnly"),c.restore!==!1?e("lastLevel"):e("fullLevel")].join(" · "),Ye),Qt=k&&!N.controls.some(se=>se.address)?Vt("feedback","feedback",e("feedback"),[r.state,r.brightness_state].filter(Boolean).join(" · "),`<small>${e("feedbackWithoutKnx")}</small>`+(r.brightness_state?si():"")+H("mode",R("yaml")+e("editYaml"),"soft")):"";u(".settings").innerHTML=K+Fa()+ja()+oe+an+Qt,ni()}function Da(){let r=Object.entries(b).filter(([c])=>!N.lights.includes(c)&&!N.power.some(p=>p.entity===c));return`<div class="adder stack">${ee(e("chooseLight"),"newLamp",{"":e("select"),...Object.fromEntries(r),custom:e("otherLight")},"")}<div class="customLamp stack" hidden>${Ve(e("entityId"),"newId","light.")}<div class="line spread"><small class="addError" role="alert"></small>${H("customAdd",e("add"),"soft compact")}</div></div></div>`}function Gt(){return N.power.length===1?N.power[0]:void 0}function Wt(r){return r.map(c=>c.entity||c.switch).join("|")}function ht(r){return r.entity?g[r.entity]||r.entity:ie(r.switch)?.label||e("knxRelay")+" · "+r.switch}let Gs=r=>{let c=Object.keys(b).indexOf(r);return["#179ee4","#e59028","#1ea788","#bd80e7","#dc607b","#238cdb","#43b89c","#db7c34"][c]||"hsl("+[...r].reduce((p,k)=>(p*31+k.charCodeAt(0))%360,0)+" 63% 55%)"},Ws=r=>`<span class="dot" style="background:${Gs(r)}"></span>`,ai=r=>(r<0?"−":r>0?"+":"")+Math.abs(r)+" pt";function Xs(){let r=Pt(N),c=Math.max(...r)-Math.min(...r);return c?e("offsetSpread")+" · "+c+" pt":e("equalBrightness")}function Ba(r,c){let p=N.brightness?.offsets?.[r]||0;return`<label class="offset"><span class="line">${Ws(r)}<span class="grow">${T(b[r]||r)}</span><strong class="out" data-val="shift${c}">${ai(p)}</strong></span>
 <input aria-label="${T(e("offsetLabel",{name:b[r]||r}))}" class="cursor-interaction" type="range" min="-100" max="100" step="1" value="${p}" data-range="shift${c}" style="--inkbar:${Gs(r)};--p:${50+p/2}%"></label>`}function oi(r){return ci(r)?'<span class="projectMark">'+R("tree")+"ETS</span>":""}function ja(){let r=Gt(),c=ie(r?.switch);if(N.power.length>1)return Vt("supply","plug",e("power"),e("powerCount",{count:N.power.length}),N.power.map(oe=>"<span>"+T(ht(oe))+"</span>").join("")+H("mode",R("yaml")+e("editYaml"),"soft"));let p=r?ht(r):e("directPower"),k=r?(r.entity?"Home Assistant":c?.output?e("knxRelay")+" · "+c.output:e("knxRelay"))+(r.keep_on?" · "+e("staysOn"):" · "+e("followsLight")):e("bulbPowered"),O=`<span class="bubble hot">${R("plug")}</span><span class="grow"><strong>${T(p)}</strong><small>${T(k)}</small></span>${oi(c)}${R("next")}`,I=!r&&Js(),K=I?H("suggestPower",R("link")+`<span class="grow"><strong>${e("suggestedRelay")}</strong><small>`+T(I.label)+" · "+I.output+"</small></span>"+R("next"),"offer"):"";return`<div class="block stack controls supplyGroup"><h3>${e("power")}</h3>${H("supplyEdit",O,"ctrlHead")}${K}</div>`}function Js(){let r=N.controls.map(p=>ie(p.address)).find(p=>p?.suggestion);if(!r)return;let c=Ft(r.suggestion);if(!N.controls.some(p=>p.address===c.address))return c}let Ne=!1,Xt=r=>!!(r.dim||r.hold),ri=r=>'<span class="bubble '+(r.entity?"wireless":"")+'">'+R(r.entity?"remote":"wall")+"</span>",li=r=>new Map([["single",e("singlePress")],["double",e("doublePress")],["long_press",e("longPress")]]).get(r)||r;function Ra(r){let c=ie(r.address);return(r.entity?li(r.event):ci(c)&&c.inputs?"KNX · "+Bt(c,e):"KNX · "+r.address)+(r.entity||!r.dim?" · "+t[r.action]:"")+(Xt(r)?" · "+e("dimming"):"")}function Fa(){let r=N.controls.map((c,p)=>{let k=ri(c)+'<span class="grow"><strong>'+T(c.name)+"</strong><small>"+T(Ra(c))+"</small></span>"+oi(ie(c.address))+R("next");return'<div class="ctrl">'+H("edit-"+p,k,"ctrlHead")+"</div>"}).join("");return`<div class="block stack controls">
 <div class="line spread"><h3>${e("controls")}</h3>${H("addControl",Ne?e("cancel"):R("plus")+e("addControl"),"compact")}</div>
 ${Ne?'<div class="stack">'+ee(e("newSource"),"newControl",{"":e("chooseSource"),knx:e("knxSource"),zigbee:e("zigbeeSource"),event:e("eventSource")},"")+"</div>":""}
 <div>${r||`<small>${e("appControl")}</small>`}</div>
 </div>`}function Qe(){return M?.kind==="knx"&&M.tab==="listen"&&!M.capture}let M=null,ci=r=>!!r&&!r.unlinked;function Qs(r){Ne=!1,E=!1,M=Na(N,r,ie)}function Jt(r){let c=M,p=N.controls.findIndex((k,O)=>O!==c.n&&k.address===r.address);return p!==-1?e("usedBy",{name:N.controls[p].name}):!c.power&&N.power.some(k=>k.switch===r.address)?e("powerInUse"):""}function Zs(){return La(M,Xn(M.power),Jt,M.power&&Js(),e)}function qa(){return`<div class="stack selectList">
  <div class="line projectName">${R("tree")}<strong>${T(Rt||e("project"))}</strong></div>
  <label class="searchField">${R("find")}<input type="search" data-draft="query" placeholder="${e("searchPlaceholder")}" aria-label="${e("searchProject")}" autocomplete="off" value="${T(M.query)}"></label>
  ${jt?ze(e(jt)):""}<div class="matches" aria-live="polite">${Zs()}</div>
 </div>`}let Le=(r,c,p,k="")=>`<label class="field grow"><span>${r}</span><input type="text" data-draft="${c}" placeholder="${T(k)}" autocomplete="off" spellcheck="false" value="${T(p)}"></label>`,ze=(r,c=!1)=>`<div class="line knxNote ${c?"warn":""}">${R("info")}<span>${T(r)}</span></div>`;function Ka(r,c){let p=M;return`<div class="matchRow">
 <span>${{address:p.power?e("control"):e("switchLight"),dim:e("dimming"),state:p.power?e("relayState"):e("lightState"),brightness_state:e("brightness")}[r]}</span>
 <div>${T(c.meta[r].name)}${p.advanced?"<small>"+T(c[r])+" · DPT "+T(Ks(c,r))+"</small>":""}</div>
 </div>`}function za(r){let c=M,p=c.power?r.state?["address","state"]:["address"]:["address",...c.enableDim&&r.dim?["dim"]:[],...c.feedback?[...c.state?["state"]:[],...c.enableDim&&c.brightness_state&&r.brightness_state?["brightness_state"]:[]]:[]],k=c.power?(r.device||e("actuator"))+" · "+r.channel:r.inputs?.join("  /  ")||"",O=`<div class="technical"><small>${c.power?e("actuator"):e("knxInputs")}</small><div>${T(k)}</div></div>`;return`<div class="mapping">
  <div class="line spread"><strong>${e("mappings")}</strong>${H("ets-details",(c.advanced?e("hide"):e("addressesDpt"))+R("down"),"compact more",'aria-expanded="'+c.advanced+'"')}</div>
  ${p.map(I=>Ka(I,r)).join("")}
  ${c.advanced&&k?O:""}
 </div>`}function Ha(r){return!r?.inputs||!r.receivers?"":r.receivers>1?ze(e("multipleReceivers",{count:r.receivers}),!0):ze(M.power?e("directOutput"):e("directRelay",{output:r.output}),!0)}function Ua(r){let c=M,p=(Rt||e("project"))+" · "+(c.power?Rs(r,e):Bt(r,e));return`<div class="line activeGroup">
  <span class="bubble">${R(c.power?"plug":"wall")}</span>
  <div class="grow"><strong>${T(r.label)}</strong><small>${T(p)}</small></div>
  ${c.tab==="ets"?H("ets-change",e("change"),"compact"):""}
 </div>`}function fi(){return Oe(e("keepOn"),"draft.keep_on",M.keep_on,M.keep_on?e("keepOnHelp"):e("cutPowerHelp"))}function di(r){let c=M,p=c.tab==="manual";if(c.power)return fi();let k=qs(N.knx?.state)?.name||N.knx?.state||N.knx?.brightness_state,O=p||r?.dim,I=p||r&&!r.receivers&&(r.state||c.enableDim&&r.brightness_state),K=c.otherFeedback?c.feedback?e("replaceFeedback"):T(e("keepFeedback",{source:k})):e("syncHelp"),oe=!p&&I?[r.meta.state,...c.enableDim?[r.meta.brightness_state]:[]].filter(Boolean).map(Qt=>T(Qt.name+" · "+Qt.address)).join(" / "):"",Ee=ee(e("action"),"draft.action",t,c.action),Ye=O?Oe(e("enableDim"),"draft.enableDim",c.enableDim,c.enableDim&&!p?e("dimHelp"):""):"",an=I?Oe(e("syncKnx"),"draft.feedback",c.feedback,K+(oe?"<br>"+oe:"")):"";return Ee+Ye+(p&&c.enableDim?Le(e("dimmingDpt"),"dim",c.dim,"4/2/11"):"")+an+(p&&c.feedback?`<div class="dual">${Le(e("optionalState"),"state",c.state,"4/1/11")}${Le(e("optionalBrightness"),"brightness_state",c.brightness_state,"4/4/11")}</div>`:"")+(I&&c.feedback&&(p||c.enableDim&&c.brightness_state)?si():"")}function ui(r){let c=M,p=c.power&&!r.inputs?ze(e("verifyOutput",{output:r.output,name:N.name})):"";return Ua(r)+Ha(r)+za(r)+p+di(r)+(!c.power&&c.advanced?Le(e("controlName"),"name",c.name):"")}function Ya(){let r=M;return(r.power?"":Le(e("controlName"),"name",r.name,e("knxButton")))+`<div class="${r.power?"dual":"stack"}">${Le(r.power?e("relayControl"):e("switchingDpt"),"address",r.address,r.power?"6/0/8":"4/0/11")}${r.power?Le(e("optionalRelayState"),"state",r.state,"6/1/8"):""}</div><small class="resolved"></small>`+di()}function pi(){let r=u(".resolved");if(!r)return;let c=ie(M.address);r.textContent=c?.unlinked?e("noActuator"):c?(Rt||e("project"))+" · "+c.meta.address.name+(c.output&&c.inputs?" · "+e("connectedRelay",{output:c.output}):""):M.address?e("unknownAddress"):""}function Va(){let r=M,c=!!r.entity&&!(r.entity in g)||r.custom,p={"":e("select"),...g,custom:e("enterEntity")};return ee(e("powerEntity"),"draft.chooseEntity",p,c?"custom":r.entity)+(c?Le(e("entityId"),"entity",r.entity,e("plugExample")):"")+fi()}function He(){let r=M;if(r.kind==="event"){u(".heading").innerHTML=ut("ets-close",e("back"),"arrow-left")+"<h2>"+e("eventEntity")+"</h2>"+(r.edit?ut("ets-delete",e("removeControl"),"delete-outline"):""),u(".settings").innerHTML='<div class="block stack sourceForm">'+xi(r,x,s.api.states,e)+'<small class="draftError" role="alert">'+T(r.error)+"</small></div>",u(".issue").hidden=!0,u("footer").innerHTML='<div class="line">'+Ae("ets-close",e("cancel"))+Ut("ets-confirm",e("confirm"))+"</div>";return}let c={ets:e("project"),listen:e("listen"),manual:e("manual")},p=`<div class="methods" aria-label="${e("method")}">${Object.entries(c).map(([Ee,Ye])=>H("ets-tab-"+Ee,R({ets:"tree",listen:"radio",manual:"form"}[Ee])+Ye,"",'aria-pressed="'+(Ee===r.tab)+'"')).join("")}</div>`,k=ut("ets-close",e("back"),"arrow-left"),O=!r.power&&r.edit?ut("ets-delete",e("removeKnx"),"delete-outline"):"";u(".heading").innerHTML=`<div class="line">${k}<h2>${r.power?e("power"):r.edit?e("knxControl"):e("addKnx")}</h2></div>${O}`;let I=r.power?ee(e("powerType"),"draft.kind",{none:e("directPower"),ha:e("haPower"),knx:e("knxRelay")},r.kind):"",K;r.kind==="none"?K=ze(e("directHelp")):r.kind==="ha"?K=Va():K=p+(r.tab==="ets"?r.choose?qa():ui(ie(r.address)):r.tab==="manual"?Ya():Ta()),u(".settings").innerHTML=`<div class="block stack sourceForm">${I}${K}<small class="draftError" role="alert">${T(r.error)}</small></div>`,u(".feedbackOptions")&&(u(".feedbackOptions").hidden=!r.brightness_state,ni()),pi(),Qe()?Ca():Ht(),u(".issue").hidden=!0;let oe=r.kind!=="knx"||r.tab==="manual"||r.tab==="ets"&&!r.choose||r.tab==="listen"&&r.capture&&r.capture!=="unmapped";u("footer").innerHTML=`<div class="line">${Ae("ets-close",e("cancel"))}${oe?Ut("ets-confirm",e("confirm")):""}</div>`}function Ga(r,c){let p=M;if(p.error="",r==="chooseEntity")p.custom=c==="custom",p.custom||(p.entity=c);else if(p[r]=c,r==="feedback"&&(p.feedbackEdited=!p.otherFeedback),r==="kind"&&c==="knx"&&!p.address&&(p.choose=!0),p.tab!=="manual"&&r==="enableDim"&&!c&&!p.state&&(p.feedback=!1),p.tab!=="manual"&&c&&(r==="enableDim"||r==="feedback")){let k=ie(p.address);r==="enableDim"&&(p.dim=k?.dim||""),r==="feedback"&&(p.state=k?.state||""),p.feedback&&p.enableDim&&(p.brightness_state=k?.brightness_state||"")}He()}function en(){M=null,Ne=!1,ae()}function Wa(){let r=M;if(r.kind==="knx"){let c=ie(r.address);if(c&&Jt(c))throw Error(Jt(c));if(c?.unlinked&&r.tab!=="manual")throw Error(e("missingActuator"))}if(r.power)if(r.kind==="none")W("power",[]);else{let c=r.kind==="ha"?{entity:r.entity,keep_on:r.keep_on}:{switch:r.address,...r.state?{state:r.state}:{},keep_on:r.keep_on};if(!N.power.length)W("power",[c]);else for(let p of["switch","state","entity","keep_on"])W("power.0."+p,c[p])}else if(r.kind==="event")hi(r,r.control,["name","entity","event","action","hold"]);else{let c={name:r.name.trim()||e("knxButton"),address:r.address,action:r.action};if(r.enableDim&&(c.dim=r.dim),hi(r,c,["name","address","action","dim"]),r.feedback||r.feedbackEdited){let p=r.feedback&&(r.enableDim||r.tab==="manual")&&r.brightness_state;if(r.feedback&&!r.state&&!p)throw Error(e("feedbackRequired"));W("knx.state",r.feedback&&r.state||void 0),W("knx.brightness_state",p||void 0),W("knx.brightness_feedback",p&&r.brightness_feedback==="always"?"always":void 0)}}n(String(q)),Ie(),en()}function Xa(r){let c=M;if(r==="close")return en();if(r==="more"){c.limit+=50,u(".matches").innerHTML=Zs();return}if(r.startsWith("bind-")&&qt){let p=r.slice(5);c[p]=qt.ga,p==="dim"&&(c.enableDim=!0),c.tab="manual",c.capture=null,c.error="",He();return}if(r==="delete")return!c.power&&c.edit&&Ja(c.n),en();if(r==="confirm")try{return Wa()}catch(p){zt(),c.error=p.message,u(".draftError").textContent=c.error;return}if(c.error="",r.startsWith("tab-")){let p=r.slice(4);if(p===c.tab)return;c.tab!=="manual"&&p==="manual"&&!c.enableDim&&(c.brightness_state=""),c.tab=p,c.query="",c.capture=null,p==="ets"&&(c.choose=!0)}else r==="change"?(c.choose=!0,c.query=""):r.startsWith("pick-")?Fs(M,Ft(r.slice(5)),N):r==="details"?c.advanced=!c.advanced:r==="repeat"&&(c.capture=null);He()}function Ja(r){q.deleteIn(["controls",r]),Ie()}function hi(r,c,p){if(!r.edit){q.get("controls").flow=!1,q.addIn(["controls"],c);return}for(let k of p)W(["controls",r.n,k],c[k])}function Qa(){let r=N.controls.map((c,p)=>{let k=T(c.name),O=c.entity?li(c.event):e("press"),I=H("press-"+p,T(O),"test soft",'aria-label="'+k+" · "+T(O)+'"'),K=(oe,Ee,Ye)=>H(oe+"-"+p,R(Ee),"touch soft step",'aria-label="'+Ye+" · "+k+'"');return`<div class="stack unit">
   <div class="line">${ri(c)}<strong class="grow">${k}</strong><small>${T(t[c.action])}</small></div>
   <div class="line">${I}${Xt(c)?K("dimDown","minus",e("decrease"))+K("dimUp","plus",e("increase")):""}</div>
  </div>`}).join("");return r?`<div class="block stack commandTests"><h3>${e("testControls")}</h3>${r}
 ${N.controls.some(Xt)?`<small>${e("holdHint")}</small>`:""}</div>`:""}function mi(){u(".filename").textContent=S.id+".yaml";let r=u(".validation");r&&(r.textContent=P?e("previewLast"):N.power.length>1?e("validPaused"):e("validUpdated"))}function gi(){let r=u(".plot");r&&(r.innerHTML=ya(N,S,Gs,e("curveLabel")+" · "+Xs()))}function tn(){if(!N){u("aside").innerHTML="";return}if(N.power.length>1){u("aside").innerHTML=`<ha-card class="pane"><div class="heading"><h2>${e("paused")}</h2></div><div class="block stack" role="status"><strong>`+e("supplies",{count:N.power.length})+`</strong><span>${e("multiplePowerHelp")}</span>`+N.power.map(c=>'<div class="line"><span class="bubble">'+R("plug")+'</span><span class="grow">'+T(ht(c))+"<small>"+(c.keep_on?e("staysOn"):e("followsLight"))+"</small></span></div>").join("")+"</div></ha-card>",gi();return}let r=Gt();u("aside").innerHTML=`<ha-card class="pane">
 <div class="heading"><h2>${e("preview")}</h2><span class="sim">${e("simulation")}</span></div>
 ${ba(N.lights.length>1)}
 <div class="preview">
 <div class="line"><div class="grow"><h2>${T(N.name)}</h2><small id="slstatus"></small></div>${H("power",R("power"),"power",'aria-label="'+e("toggleLight")+'"')}</div>
 ${Ia(e("brightness"),"level",S.level,100,1)}
 <div class="stack" id="slread"></div>
 ${r?'<div class="hr">'+Oe(r.entity?T(ht(r)):e("powerRelay"),"supply",S.supply,r.entity?T(r.entity):T(ie(r.switch)?.label||"KNX · "+r.switch))+"</div>":""}
 </div>
 ${Qa()}
 <div class="log" aria-live="polite"></div></ha-card>`,Ue()}function Ue(){N.power.length<=1&&wa(f,N,S,b,Ws,U||nn,e),gi()}function ae(){if(Qe()||Ht(),Kt(),u(".columns").classList.toggle("single",Q),Q){Oa();return}zt(),P&&(A=!0),M?He():(Pa(),pt()),tn()}function bi(r,c){let p=r&&!S.supply;r?(!S.on&&N.brightness?.restore===!1&&(S.level=100),S.supply=!0):Gt()?.keep_on===!1&&(S.supply=!1),S.on=r,Yt(c+" → "+(p?e("restored")+" ":"")+(r?e("lightAt",{level:S.level}):e("turnedOff"))),Ue()}function Za(r){let c=Number(r.split("-")[1]),p=N.controls[c],k={toggle:!S.on,on:!0,off:!1,on_off:!S.on}[p.action],O=p.entity?p.event:p.address+(p.action==="on_off"?" · "+Number(k):"");bi(k,p.name+" · "+O)}function yi(r){let c=p=>{u(".addError").textContent=p};if(!Fn(r))return c(e("useLight"));if(N.lights.includes(r))return c(e("duplicateLight"));if(N.power.some(p=>p.entity===r))return c(e("alreadyPower"));q.addIn(["lights"],r),E=!1,L.add("curve"),Ie(),ae()}function eo(r){let c=r.dataset.key,p=r.type==="checkbox"?r.checked:r.value.trim();if(c==="file")return Vs(Number(p));if(c!=="first"){if(c==="knx.brightness_feedback")return ii(p);if(c.startsWith("draft."))return Ga(c.slice(6),p);if(c==="supply"){S.supply=p,S.on=!1,Yt(ht(Gt())+" → "+e(p?"restoredOff":"powerCut")),Ue();return}if(c==="newLamp"){p==="custom"||!p?(u(".customLamp").hidden=!p,p&&u('[data-key="newId"]').focus()):yi(p);return}if(c==="newControl")return p?(p==="knx"?Qs(N.controls.length):M=rn(N.controls.length,null,p,e),ae()):void 0;if(M?.kind==="event")return c.startsWith("choose.")?(M.custom=p==="custom",Zt(M,"entity",M.custom?"":p)):Zt(M,c.replace("controls."+M.n+".",""),p),He();if(c.startsWith("lights.")){let k=Number(c.split(".")[1]);W(["brightness","offsets",N.lights[k]],void 0),W(c,p)}else c==="brightness.travel_seconds"&&(p=Number(p)),!p&&["power.0.state","knx.brightness_state"].includes(c)&&(p=void 0),W(c,p);Ie(),ae()}}function wi(r){!S.supply||!S.on?(S.supply=!0,S.on=!0,S.level=1):S.level=Math.max(1,Math.min(100,S.level+r)),Ue()}let sn=null,nn=!1;function mt(){if(!U)return;clearInterval($),U=!1;let r=sn;sn=null,Yt(r.name+" · "+(r.hold?.stop||r.dim)+" · "+e("stopAt",{level:S.level})),Ue()}function vi(r){mt();let[c,p]=r.dataset.a.split("-"),k=c==="dimUp"?1:-1,O=Number(p),I=N.controls[O];U=!0,sn=I,wi(k*4),$=setInterval(()=>{wi(k),(S.level===100&&k>0||S.level===1&&k<0)&&mt()},(N.brightness?.travel_seconds||4)*10)}f.addEventListener("pointerdown",r=>{let c=r.target.closest("button.touch");!c||r.button!==0||(c.setPointerCapture(r.pointerId),vi(c))});for(let r of["pointerup","pointercancel","lostpointercapture"])f.addEventListener(r,mt);window.addEventListener("blur",mt,{signal:o}),f.addEventListener("keydown",r=>{let c=r.target.closest(".touch");c&&["Enter"," "].includes(r.key)&&(r.preventDefault(),r.repeat||vi(c))}),f.addEventListener("keyup",mt),f.addEventListener("input",r=>{let c=r.target,p=c.dataset.range;if(Q){u(".issue").hidden=!0,(c.dataset.draft==="label"||c.matches("textarea"))&&Ys();return}if(M?.kind==="event"&&c.matches("input:not([type])")){let O=c.dataset.key.replace("controls."+M.n+".","");Zt(M,O,c.value.trim()),u(".draftError").textContent="";return}if(c.dataset.draft&&M){let O=c.dataset.draft;M[O]=c.value.trim(),M.error="",u(".draftError").textContent="",O==="query"?(M.limit=50,u(".matches").innerHTML=Zs()):O==="address"?pi():O==="brightness_state"&&u(".feedbackOptions")&&(u(".feedbackOptions").hidden=!M[O]);return}if(c.matches("textarea")){C="",S.txt=c.value;let O=Wt(N?.power||[]);zt(),!P&&O!==Wt(N.power)&&(S.supply=!0),tn(),mi(),pt();return}if(c.dataset.key==="newId"){u(".addError").textContent="";return}if(c.matches("input:not([type])")){C="";let O=c.dataset.key,I=c.value.trim();W(O,!I&&["power.0.state","knx.brightness_state"].includes(O)?void 0:I),Ie(),c.setAttribute("aria-invalid",String(!!P));for(let K of h(".settings select,.settings button,.settings input[type=checkbox],.settings input[type=range],.settings input:not([type])"))K!==c&&(K.disabled=!!P);tn(),pt();return}if(!p)return;let k=Number(c.value);if(c.style.setProperty("--p",(k-Number(c.min))*100/(Number(c.max)-Number(c.min))+"%"),p==="level")nn=!0,S.on=!0,S.level=k,S.supply=!0;else{let O=Number(p.slice(5));W(["brightness","offsets",N.lights[O]],k||void 0),Ie(),u("[data-val="+p+"]").textContent=ai(k),u("[data-a=fold-curve] small").textContent=Xs(),pt()}Ue()}),f.addEventListener("change",r=>{let c=r.target;c.dataset.range==="level"&&(nn=!1,Yt(e("levelAt",{level:S.level})),Ue()),c.matches("select,input[type=checkbox]")&&eo(c),c.matches("input:not([type])")&&!P&&(c.value=c.value.trim(),M?.kind==="event"&&c.dataset.key.endsWith(".entity")&&He())}),f.addEventListener("click",async r=>{let c=r.target.closest("[data-a]");if(!c||c.disabled)return;let p=c.dataset.a;if(p==="new")return Vs(v,!0);if(p==="reload")return ei();if(p==="import"){let k=u(".paste").hidden;u(".paste").hidden=!k,u(".startFields").hidden=k,Ys(),c.outerHTML=k?Ae("import",e("visual"),"form-select"):Ae("import",e("pasteYaml"),"code-tags"),u(".issue").hidden=!0;return}if(p==="create")return Ma();if(p==="back"){Q=!1,ae();return}if(p==="save"||p==="delete")return $a(p==="delete");if(p.startsWith("ets-"))return Xa(p.slice(4));if(p==="supplyEdit"||p==="suggestPower"){Qs("power"),p==="suggestPower"&&(M.kind="knx",Fs(M,Js(),N)),ae();return}if(p==="copy"){let k=S.txt,O=()=>{let K=u("textarea");if(!K)return!1;K.focus(),K.select();try{return document.execCommand("copy")}catch{return!1}},I=!1;try{await navigator.clipboard.writeText(k),I=!0}catch{I=O()}c.isConnected&&(c.textContent=e(I?"copied":"selected"));return}if(p.startsWith("press-"))return Za(p);if(p==="power")return bi(!S.on,e("fromApp"));if(!p.startsWith("dim")){if(C="",["mode","cancel"].includes(p)&&(M=null,Ne=!1),p==="addControl")Ne=!Ne;else if(p.startsWith("edit-")){let k=Number(p.slice(5));N.controls[k].entity?M=rn(k,N.controls[k],"",e):Qs(k)}else if(p==="mode")A=!A,E=!1;else if(p==="cancel")Hn(y,v),v>=y.length&&(v=0),Q=!y.length,S=null,E=!1;else if(p==="lamp")E=!E;else if(p==="customAdd"){yi(u("[data-key=newId]").value.trim());return}else if(p.startsWith("remove-")&&N.lights.length>1){let k=Number(p.slice(7));W(["brightness","offsets",N.lights[k]],void 0),N.lights.length===2&&W("brightness.offsets",void 0),W(["lights",k],void 0),Ie()}else if(p.startsWith("fold-")){let k=p.slice(5);L.has(k)?L.delete(k):L.add(k)}ae()}});function ki(){f.lang=s.language,u('[data-a="new"]').setAttribute("label",e("newPoint")),u('[data-a="reload"]').setAttribute("label",e("reload")),u(".columns > ha-card").setAttribute("aria-label",e("configurePoint")),u("aside").setAttribute("aria-label",e("interactive"))}return s.changeLanguage=()=>{if(e=Ps(s.language),t=Ds(e),ki(),Qn(),!y.length&&!Q)return;if(C="",M&&(M.error=""),!Q){ae();return}let r=".settings input, .settings select, .settings textarea",c=Array.from(h(r),O=>O.value),p=!u(".paste").hidden,k=u(".fileOptions").open;ae(),h(r).forEach((O,I)=>{O.value=c[I]}),p&&u('[data-a="import"]').click(),u(".fileOptions").open=k,Ys()},ki(),Kt(),ei(),()=>{a.abort(),Ht(),clearInterval($)}}
