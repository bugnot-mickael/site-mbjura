/* ======================= Onglet Garanties (Bonjour Mickael et Bonjour Andrea) =======================
   Facturier de Cédric (statut « Garantie ») → dossier → Edilkamin → fiche de renvoi → facture.
   Les dossiers sont dans l'onglet « Garanties » du tableau « Suivi garanties ».
   Aucun mot de passe Edilkamin ici : la saisie sur leur site se fait avec Claude, sur l'ordinateur de Mickael. */
var FICHIER_GAR='16hIj4TYVyrc40Hvh8TflvXOOondUnYRfkOHvmUKFGrs'; // tableau « Suivi garanties » (Drive, dossier « Facturier et rdv en ligne »)
var ONGLET_GAR='Garanties';
var ENT_GAR=['Id','Créé le','N° facturier','Client','Ville','Poêle','N° série','Date intervention','Note technicien','Pièces','Dernier entretien','Distance km','Granulés','Pièces posées','Statut','N° Edilkamin','Réponse Edilkamin','Envoyée le','N° facture','Suivi','Date limite','Lien fiche'];
var CLE_GAR=['id','cree','ft','client','ville','poele','sn','date','note','pieces','entretien','km','granules','pose','statut','num','reponse','envoi','facture','suivi','limite','fiche'];
var ST_GAR=['À compléter','Envoyée','Acceptée','Refusée','À renvoyer','Facturée','Terminée'];
var GAR=null,GF='cours',GCOCHE={};
// Références vérifiées sur le catalogue Edilkamin (24/12/2026). Autres modèles : la référence se choisit dans la fiche.
var PIECES_GAR=[
 ['Motoréducteur',/moteur[ ,]*reducteur|moto-?reducteur/g,{libra:'R1119000',blade:'R1128800'}],
 ['Extracteur de fumées',/extracteur|ventilateur (de |des )?fumees?/g,{libra:'R1201800',blade:'R1034640'}],
 ["Ventilateur d'air chaud",/ventilateur(?! (de |des )?fumee)( d'?air( chaud)?| air chaud| tangentiel)?/g,{libra:'R1166260',blade:'R1021411'}],
 ['Bougie',/bougie|resistance/g,{libra:'R1169760',blade:'R1019780'}],
 ['Carte électronique',/carte( mere| electronique)?/g,{libra:'R1121010',blade:'R1093370'}],
 ['Télécommande',/telecommande|radiocommande/g,{libra:'R1115610',blade:'R1115620'}],
 ['Circulateur',/circulateur/g,{laguna:'RC00199'}],
 ['Verre',/(cote|flanc)( en)? verre( blanc| noir)?|verre( blanc| noir)?|vitre/g,{}]];
function platG(s){return Array.from(String(s||'')).map(function(c){return c.normalize('NFD').charAt(0).toLowerCase()}).join('')}
function lireNote(note,poele){var src=Array.from(String(note||'')).join(''),n=platG(note),h=[],fam=(platG(poele).match(/libra|blade|laguna/)||[])[0];
  PIECES_GAR.forEach(function(p){p[1].lastIndex=0;var m=p[1].exec(n);if(m)h.push({nom:p[0],ref:(fam&&p[2][fam])||'',a:m.index,z:m.index+m[0].length})});
  h.sort(function(x,y){return x.a-y.a});
  return h.map(function(x,i){var c=src.slice(x.z,h[i+1]?h[i+1].a:undefined).replace(/^[\s,.:;-]+/,'').replace(/^(cause|car|parce que)\s*:?\s*/i,'').replace(/^(il|elle)\s+/i,'').replace(/[\s,.;]*((^|\s)(et|ou|puis|changer|changé|remplacer|remplacé|le|la|un|une)\s*)*$/i,'').trim();
    return {ref:x.ref,nom:x.nom,panne:c,prix:''}})}
function piecesDe(t){return String(t||'').split(/\s*;\s*/).filter(Boolean).map(function(l){var c=l.split('|').map(function(x){return x.trim()});return {ref:c[0]||'',nom:c[1]||'',panne:c[2]||'',prix:c[3]||''}})}
function piecesTexte(P){var n=function(s){return String(s||'').replace(/[|;\n]/g,' ').trim()};return P.filter(function(p){return p.ref||p.nom}).map(function(p){return [n(p.ref),n(p.nom),n(p.panne),n(p.prix)].join(' | ')}).join(' ; ')}
function dFr(t){var m=String(t||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?new Date(+m[3],m[2]-1,+m[1]):null}
function frD(d){return d?('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear():''}
function eurC(n){return n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
function stockDe(ref){return ref&&GAR.stock[ref]}
function stockTxt(ref){var s=stockDe(ref);return !ref?'':!s?'pas dans le stock':s.reste>0?'en stock : '+s.reste:s.cde>0?'stock 0, en commande : '+s.cde:'stock 0, à recommander'}
function prixDe(p){return p.prix?nombre(p.prix):(GAR.prix[p.ref]||0)}
function motsNom(s){return sansAcc(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(function(x){return x.length>1}).sort().join(' ')}
function entretienDe(client){var k=motsNom(client);if(!k)return null;return GAR.ent.filter(function(e){return e.k===k})[0]||null}
// dernier entretien connu avant l'intervention (date « Fait » ou liste « Entretiens : … » des notes), sinon la date d'installation
function dateEntretien(e,avant){if(!e)return '';var lim=dFr(avant)||new Date(),l=(e.notes.match(/Entretiens\s*:\s*([^·]*)/i)||['',''])[1],I=(e.notes.match(/Install\S*\s+le\s+(\d{1,2}\/\d{1,2}\/\d{4})/i)||['',''])[1];
  var D=(l.match(/\d{1,2}\/\d{1,2}\/\d{4}/g)||[]).concat(e.fait?[e.fait]:[]).map(dFr).filter(function(d){return d&&d<=lim}).sort(function(a,b){return b-a});
  return D.length?frD(D[0]):I&&dFr(I)<=lim?frD(dFr(I)):''}
// distance par la route depuis Bletterans (itinéraire IGN) ; sans réponse, même estimation que les propositions de rendez-vous
var BASE_GAR=[46.750531,5.466416];
function lieuGar(q){return fetch('https://api-adresse.data.gouv.fr/search/?q='+encodeURIComponent(q)+'&limit=1&lat='+BASE_GAR[0]+'&lon='+BASE_GAR[1]).then(function(r){return r.json()}).then(function(j){var f=j.features&&j.features[0];return f&&f.properties.score>0.5?[f.geometry.coordinates[1],f.geometry.coordinates[0]]:null}).catch(function(){return null})}
function kmGar(client,ville){var e=entretienDe(client),q=e&&(!ville||motsNom(e.ville)===motsNom(ville))?e.adr:ville;if(!q)return Promise.resolve('');
  return lieuGar(q).then(function(c){return c||q===ville||!ville?c:lieuGar(ville)}).then(function(c){if(!c)return '';var vol=distKm(BASE_GAR,c);if(vol>150)return '';
    return fetch('https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&profile=car&optimization=fastest&getSteps=false&distanceUnit=kilometer&start='+BASE_GAR[1]+','+BASE_GAR[0]+'&end='+c[1]+','+c[0]).then(function(r){return r.json()}).then(function(j){if(!(j.distance>=0))throw 0;return j.distance}).catch(function(){return vol*1.3}).then(function(d){return String(Math.max(1,Math.round(d)))})}).catch(function(){return ''})}
function limiteDe(g){if(g.limite)return dFr(g.limite);if(g.statut!=='À compléter')return null;var d=dFr(g.date);return d?plusJ(d,30):null}
function manque(g){var m=[],P=piecesDe(g.pieces);
  if(!g.sn)m.push('n° de série');if(!dFr(g.date))m.push("date d'intervention");
  if(!P.length)m.push('pièce');P.forEach(function(p){if(!p.ref)m.push('référence '+(p.nom||'de la pièce').toLowerCase());if(!p.panne)m.push('panne '+(p.nom||p.ref).toLowerCase())});
  if(!g.entretien)m.push('dernier entretien');if(!g.km)m.push('km');if(!g.granules)m.push('granulés');if(!/^oui/i.test(g.pose))m.push('pièces posées');return m}
function prete(g){return g.statut==='À compléter'&&!manque(g).length}

function afficherGaranties(force){var z=document.getElementById('garanties');if(GAR&&!force)return rendreGaranties();
  z.innerHTML='<div class="vide">Chargement des garanties…</div>';
  lot([{op:'lire',f:FICHIER_GAR,plage:"'"+ONGLET_GAR+"'!A2:V800",affiche:true},{op:'lire',f:'facturier',plage:"'Registre'!A5:V3000",affiche:true},
    {op:'lire',f:'ventes',plage:"'Entretiens'!A14:P4000",affiche:true},{op:'lire',f:'stock',plage:"'Stock'!A5:J600",affiche:true},
    {op:'lire',f:'stock',plage:"'Pièces'!A5:F600",affiche:true},{op:'lire',f:'stock',plage:"'Sorties'!A5:H3000",affiche:true}]).then(function(r){
    if(r[0].erreur)throw new Error(r[0].erreur);
    GAR={dos:val(r[0],[]).map(function(x,i){var g={l:i+2};CLE_GAR.forEach(function(k,j){g[k]=txt(x[j])});return g}).filter(function(g){return g.id}),stock:{},prix:{},err:r.filter(function(x){return x.erreur}).map(function(x){return x.erreur}),le:new Date()};
    GAR.ent=val(r[2],[]).filter(function(x){return txt(x[0])}).map(function(x){return {k:motsNom(x[0]),nom:txt(x[0]),adr:[txt(x[1]),txt(x[2]),txt(x[3])].filter(Boolean).join(' '),ville:txt(x[3]),fait:/^fait/i.test(txt(x[7]))?txt(x[8]):'',notes:txt(x[12])}});
    val(r[3],[]).forEach(function(x){if(txt(x[0]))GAR.stock[txt(x[0])]={nom:txt(x[1]),reste:nombre(x[6]),cde:nombre(x[7])}});
    val(r[4],[]).forEach(function(x){if(txt(x[0]))GAR.prix[txt(x[0])]=nombre(x[5])});
    var sorties=val(r[5],[]),deja={};GAR.dos.forEach(function(g){if(g.ft)deja[g.ft]=1});
    // lignes d'exemple du facturier : leur lien PDF ne mène à aucun fichier
    GAR.nouv=val(r[1],[]).filter(function(x){return /^garantie/i.test(txt(x[6]))&&txt(x[1])&&!deja[txt(x[1])]&&/\/file\/d\//.test(txt(x[13]))}).map(function(x){
      var ft=txt(x[1]),note=[txt(x[21]),txt(x[20])].filter(Boolean).join(' – ').replace(/\s*\n\s*/g,', '),poele=txt(x[11]),e=entretienDe(x[3]);
      var P=lireNote(note,poele),S=sorties.filter(function(s){return txt(s[1])===ft&&txt(s[4])});
      S.forEach(function(s){var ref=txt(s[4]);if(P.some(function(p){return p.ref===ref}))return;var v=P.filter(function(p){return !p.ref})[0];if(v){v.ref=ref}else P.push({ref:ref,nom:txt(s[5]),panne:'',prix:''})});
      return {id:'G'+ft,cree:'',ft:ft,client:txt(x[3]),ville:txt(x[4]),poele:poele,sn:txt(x[12]),date:txt(x[0]),note:note,pieces:piecesTexte(P),entretien:dateEntretien(e,x[0]),km:'',granules:'A1',pose:/(^|[^a-z])(a (changer|remplacer|commander|prevoir|poser)|en attente)/.test(platG(note))?'':'Oui',statut:'À compléter',num:'',reponse:'',envoi:'',facture:'',suivi:'',limite:'',fiche:'',pdf:txt(x[13])}});
    creerAuto();rendreGaranties()
  }).catch(function(e){z.innerHTML='<div class="alerte">Impossible de lire les garanties : '+esc(e.message)+' <button class="btn petit" onclick="afficherGaranties(true)">Réessayer</button></div>'})}

function etiqG(g){var c={'Acceptée':'dispo','Facturée':'dispo','Terminée':'','Refusée':'acde','À renvoyer':'acde','Envoyée':'resa'}[g.statut];
  return '<span class="etiq '+(prete(g)?'dispo':c==null?'cde':c)+'">'+(prete(g)?'Prête à envoyer':esc(g.statut))+'</span>'}
function joursG(d){return Math.round((jour0(d)-jour0(new Date()))/864e5)}
function rendreGaranties(){var z=document.getElementById('garanties'),G=GAR.dos,n=function(f){return G.filter(f).length};
  var F=[['cours','En cours',function(g){return !/Facturée|Terminée/.test(g.statut)}],['c','À compléter',function(g){return g.statut==='À compléter'}],['e','Envoyées',function(g){return g.statut==='Envoyée'}],['a','Acceptées',function(g){return g.statut==='Acceptée'}],['r','Refusées',function(g){return g.statut==='Refusée'}],['v','À renvoyer',function(g){return g.statut==='À renvoyer'}],['x','Terminées',function(g){return /Facturée|Terminée/.test(g.statut)}]];
  var f=F.filter(function(x){return x[0]===GF})[0][2],L=G.filter(f).sort(function(a,b){var x=limiteDe(a),y=limiteDe(b);return (x?+x:9e15)-(y?+y:9e15)});
  var ligne=function(g){var lim=limiteDe(g),j=lim?joursG(lim):null,m=g.statut==='À compléter'?manque(g):[];
    return '<div class="item clic" tabindex="0" onclick="ficheGar('+g.l+')" onkeydown="if(event.key===\'Enter\')ficheGar('+g.l+')"><div class="txt"><b>'+esc(g.client)+'</b> '+etiqG(g)+'<div class="sous">'+esc([g.poele,g.sn?'n° '+g.sn:'',g.num?'dossier '+g.num:'',g.date?'du '+g.date:''].filter(Boolean).join(' · '))+'</div>'+
      (g.pieces?'<div class="sous">'+piecesDe(g.pieces).map(function(p){return esc(p.nom||p.ref)+(p.panne?' ('+esc(p.panne)+')':'')}).join(', ')+'</div>':'')+
      (m.length?'<div class="sous" style="color:var(--orange)">Il manque : '+esc(m.join(', '))+'</div>':'')+(g.statut==='Refusée'&&g.reponse?'<div class="sous" style="color:var(--rouge)">'+esc(g.reponse)+'</div>':'')+
      (lim?'<div class="sous" style="font-weight:bold;color:'+(j<=7?'var(--rouge)':'inherit')+'">Avant le '+frD(lim)+(j<0?', délai dépassé':', '+j+' jour'+(j>1?'s':''))+'</div>':'')+'</div><span class="voir">Ouvrir ›</span></div>'};
  var nv=GAR.nouv.map(function(g,i){return '<div class="item"><div class="txt"><b>'+esc(g.client)+'</b> <span class="etiq">'+esc(g.ft)+'</span><div class="sous">'+esc([g.poele||'poêle non noté',g.sn?'n° '+g.sn:'n° de série non noté','du '+g.date].join(' · '))+'</div><div class="sous">« '+esc(g.note||'aucune note')+' »</div></div><button class="btn rouge petit" '+(AUTO_GAR?'disabled ':'')+'onclick="creerGar('+i+',this)">'+(AUTO_GAR?'Création…':'Créer le dossier')+'</button></div>'}).join('');
  var np=n(prete),nf=G.filter(aFacturer).length;
  z.innerHTML=(GAR.err.length?'<div class="alerte">Une partie des tableaux n\'a pas pu être lue : '+esc(GAR.err.join(' ; '))+'</div>':'')+
    '<div class="stk-outils">'+(window.GAR_ANDREA?'':'<button class="btn rouge" onclick="envoyerGar()">Envoyer les garanties prêtes ('+np+')</button>')+'<button class="btn" onclick="factureGar()">Préparer la facture ('+nf+')</button><button class="btn" onclick="ficheGar(0)">+ Dossier</button><button class="btn petit" onclick="afficherGaranties(true)">↻ Actualiser</button></div>'+
    '<div class="grille">'+(nv?carte('Nouvelles dans le facturier',GAR.nouv.length,nv,true):'')+
    carte('Suivi des garanties',L.length,'<div class="chips" style="margin:8px 0">'+F.map(function(x){return '<button class="'+(x[0]===GF?'on':'')+'" onclick="GF=\''+x[0]+'\';rendreGaranties()">'+x[1]+' ('+n(x[2])+')</button>'}).join('')+'</div>'+(L.map(ligne).join('')||'<div class="vide">Aucun dossier ici.</div>'),true)+'</div>'+
    '<div class="sous" style="margin-top:10px">Lu à '+heure(GAR.le)+'. Les réponses d\'Edilkamin sont relevées le mardi matin.'+(window.GAR_ANDREA?' L\'envoi à Edilkamin se fait depuis Bonjour Mickael ('+np+' prête'+(np>1?'s':'')+').':'')+'</div>'}

function rangG(g){return CLE_GAR.map(function(k){return String(g[k]||'').replace(/^=/,"'=")})}
function sauverGar(g,ensuite){var p;
  if(!g.l)p=lot([{op:'ajouter',f:FICHIER_GAR,onglet:ONGLET_GAR,entetes:ENT_GAR,ligne:rangG(g)}]).then(function(r){if(r[0].erreur)throw new Error(r[0].erreur);g.l=r[0].v;GAR.dos.push(g)});
  else p=lot([{op:'lire',f:FICHIER_GAR,plage:"'"+ONGLET_GAR+"'!A"+g.l+":A"+g.l,affiche:true}]).then(function(r){ // le tableau a pu être trié entre-temps
    if(r[0].erreur)throw new Error(r[0].erreur);if(txt((r[0].v[0]||[])[0])!==g.id)throw new Error('le tableau a changé, cliquez sur Actualiser');
    return lot([{op:'ecrire',f:FICHIER_GAR,plage:"'"+ONGLET_GAR+"'!A"+g.l+":V"+g.l,valeurs:[rangG(g)]}])}).then(function(r){if(r[0].erreur)throw new Error(r[0].erreur);GAR.dos=GAR.dos.map(function(x){return x.l===g.l?g:x})});
  return p.then(function(){rendreGaranties();if(ensuite)ensuite()})}
// une intervention « Garantie » de Cédric = un dossier créé tout seul (granulés A1, pièces posées : le poêle est reparti)
function creerUn(n){var g=Object.assign({},n);delete g.pdf;g.cree=frD(new Date());
  return kmGar(g.client,g.ville).then(function(k){g.km=k;return lot([{op:'lire',f:FICHIER_GAR,plage:"'"+ONGLET_GAR+"'!C2:C800",affiche:true}])}).then(function(r){
    if(r[0].erreur)throw new Error(r[0].erreur);var deja=(r[0].v||[]).some(function(x){return txt(x[0])===g.ft}); // déjà créé depuis un autre appareil
    return deja?null:sauverGar(g)}).then(function(){GAR.nouv=GAR.nouv.filter(function(x){return x.ft!==g.ft});rendreGaranties()})}
var AUTO_GAR=false;
function creerAuto(){if(AUTO_GAR||!GAR.nouv.length)return;AUTO_GAR=true;var n=GAR.dos.length;
  GAR.nouv.slice().reduce(function(p,x){return p.then(function(){return creerUn(x)})},Promise.resolve()).then(function(){n=GAR.dos.length-n;if(n)msg(n>1?n+' nouvelles garanties de Cédric ajoutées.':'1 nouvelle garantie de Cédric ajoutée.')}).catch(function(e){msg('Dossier non créé : '+e.message)}).then(function(){AUTO_GAR=false;rendreGaranties()})}
function creerGar(i,b){if(AUTO_GAR)return;b.disabled=true;creerUn(GAR.nouv[i]).catch(function(e){b.disabled=false;msg('Erreur : '+e.message)})}

function lignePiece(p){return '<div class="mini gp" style="border-bottom:1px solid var(--ligne);padding-bottom:8px"><input aria-label="Référence" class="gr" placeholder="Référence" style="width:110px" value="'+esc(p.ref)+'"><input aria-label="Pièce" class="gn" placeholder="Pièce" style="flex:1;min-width:130px" value="'+esc(p.nom)+'"><input aria-label="Panne" class="gc" placeholder="Panne" style="flex:1;min-width:130px" value="'+esc(p.panne)+'"><input aria-label="Prix d\'achat net" class="gx" placeholder="Prix net" style="width:80px" value="'+esc(p.prix||(GAR.prix[p.ref]?String(GAR.prix[p.ref]).replace('.',','):''))+'"><button class="btn petit" title="Retirer" onclick="this.parentNode.remove()">✕</button><span class="sous" style="width:100%">'+esc(stockTxt(p.ref))+'</span></div>'}
function ficheGar(l){var g=l?GAR.dos.filter(function(x){return x.l===l})[0]:{id:'G'+Date.now(),cree:frD(new Date()),granules:'A1',statut:'À compléter'};if(!g)return;
  var c=function(k,lab,ph,pl){return '<div'+(pl?' class="plein"':'')+'><label for="g_'+k+'">'+lab+'</label><input id="g_'+k+'" value="'+esc(g[k]||'')+'" placeholder="'+esc(ph||'')+'"></div>'};
  var e=GAR.ent.length?entretienDe(g.client):null,P=piecesDe(g.pieces),de=dateEntretien(e,g.date);
  fenetre(l?esc(g.client):'Nouveau dossier','<div class="form">'+c('client','Client')+c('ville','Ville')+c('poele','Poêle')+c('sn','N° de série')+c('date',"Date d'intervention",'jj/mm/aaaa')+c('entretien','Dernier entretien (ou mise en service)','jj/mm/aaaa')+
    (l&&!g.entretien?'<div class="plein sous">'+(e?(de?'':'Client trouvé dans les Entretiens, sans date d\'entretien faite. '+esc(e.notes)):'Client non trouvé dans les Entretiens : à chercher dans les factures du serveur.')+(de?'Trouvé dans les Entretiens : '+esc(de)+' <button class="btn petit" onclick="document.getElementById(\'g_entretien\').value=\''+esc(de)+'\'">Utiliser</button>':'')+'</div>':'')+
    c('km','Distance (km)')+c('granules','Granulés et certification','ex. Badger A1')+c('note','Note du technicien','',1)+
    '<div class="plein"><label>Pièces</label><div id="gP">'+(P.length?P:[{ref:'',nom:'',panne:'',prix:''}]).map(lignePiece).join('')+'</div><button class="btn petit" style="margin-top:8px" onclick="document.getElementById(\'gP\').insertAdjacentHTML(\'beforeend\',lignePiece({ref:\'\',nom:\'\',panne:\'\',prix:\'\'}))">+ Pièce</button></div>'+
    '<label class="chk plein" style="display:flex"><input type="checkbox" id="g_pose" '+(/^oui/i.test(g.pose)?'checked':'')+'> Toutes les pièces sont posées chez le client</label>'+
    '<div><label for="g_statut">Statut</label><select id="g_statut">'+ST_GAR.map(function(s){return '<option'+(s===g.statut?' selected':'')+'>'+s+'</option>'}).join('')+'</select></div>'+c('num','N° de dossier Edilkamin')+c('reponse',"Réponse d'Edilkamin",'',1)+c('limite','Date limite (si différente des 30 jours)','jj/mm/aaaa')+c('facture','N° de votre facture')+c('suivi','Suivi','',1)+'</div>'+
    '<div class="ap-bt" style="margin-top:14px"><button class="ap-fix" id="gOk" onclick="enregGar('+(l||0)+')">Enregistrer</button>'+(l&&/Acceptée|À renvoyer|Facturée/.test(g.statut)?'<button class="ap-tel" onclick="imprimerGar('+l+')">Fiche de renvoi à imprimer</button>':'')+(/^https:\/\//.test(g.fiche||'')?'<a target="_blank" rel="noopener" href="'+esc(g.fiche)+'">Fiche officielle Edilkamin</a>':'')+'</div>');
  FG=g;var ik=document.getElementById('g_km'),calc=function(){var v=document.getElementById('g_ville').value.trim(),n=document.getElementById('g_client').value.trim();if(ik.value||!(v||n))return;ik.placeholder='calcul…';kmGar(n,v).then(function(k){ik.placeholder='';if(!ik.value)ik.value=k})};
  calc();document.getElementById('g_ville').onchange=calc}
var FG=null;
function enregGar(l){var g=Object.assign({},FG),v=function(k){return document.getElementById('g_'+k).value.trim()};
  ['client','ville','poele','sn','date','entretien','km','granules','note','num','reponse','limite','facture','suivi'].forEach(function(k){g[k]=v(k)});
  if(!g.client){msg('Écris le nom du client.');return}
  var bad=['date','entretien','limite'].filter(function(k){return g[k]&&!dFr(g[k])});if(bad.length){msg('Date à écrire comme 23/12/2026.');return}
  g.statut=v('statut');g.pose=document.getElementById('g_pose').checked?'Oui':'';
  g.pieces=piecesTexte([].map.call(document.querySelectorAll('#gP .gp'),function(b){var q=function(c){return b.querySelector(c).value};return {ref:q('.gr').toUpperCase(),nom:q('.gn'),panne:q('.gc'),prix:q('.gx')}}));
  if(g.statut==='Envoyée'&&!g.envoi)g.envoi=frD(new Date());
  var b=document.getElementById('gOk');b.disabled=true;b.textContent='Enregistrement…';
  sauverGar(g,function(){fermer();msg("C'est enregistré.")}).catch(function(e){b.disabled=false;b.textContent='Enregistrer';msg('Erreur : '+e.message)})}

function copierG(t,b){var o=b.textContent,f=function(x){b.textContent=x;setTimeout(function(){b.textContent=o},1500)};try{navigator.clipboard.writeText(t).then(function(){f('Copié')},function(){f('Copie impossible')})}catch(e){f('Copie impossible')}}
function envoyerGar(){var Y=GAR.dos.filter(prete),N=GAR.dos.filter(function(g){return g.statut==='À compléter'&&!prete(g)});
  var m='Enregistre sur Edilkamin, avec le navigateur de mon ordinateur, ces demandes de garantie : '+Y.map(function(g){return g.client+', '+g.poele+' n° '+g.sn+' ('+piecesDe(g.pieces).map(function(p){return p.nom+' '+p.ref}).join(', ')+')'}).join(' ; ')+'. Tous les détails sont dans le tableau « Suivi garanties », onglet « '+ONGLET_GAR+' ». Note ensuite le statut et le n° de dossier dans cet onglet.';
  fenetre('Envoyer à Edilkamin',(Y.length?'<div class="titre-bloc">Prêtes, elles vont partir</div>'+Y.map(function(g){return '<div class="item"><div class="txt"><b>'+esc(g.client)+'</b><div class="sous">'+esc(g.poele+' · n° '+g.sn)+'<br>'+piecesDe(g.pieces).map(function(p){return esc(p.nom+' '+p.ref+' : '+p.panne)}).join('<br>')+'</div></div></div>'}).join(''):'<div class="vide">Aucun dossier complet pour le moment.</div>')+
    (N.length?'<div class="titre-bloc">Pas envoyées, il manque</div>'+N.map(function(g){return '<div class="item"><div class="txt"><b>'+esc(g.client)+'</b><div class="sous">'+esc(manque(g).join(', '))+'</div></div></div>'}).join(''):'')+
    (Y.length?'<p>Claude s\'ouvre avec la demande déjà écrite, il reste à appuyer sur Envoyer. Si elle n\'apparaît pas, copiez-la ici.</p><div class="ap-bt"><a class="ap-fix" target="_blank" rel="noopener" href="https://claude.ai/new?q='+encodeURIComponent(m)+'">Confirmer et ouvrir Claude</a><button class="btn" id="gCp">Copier la demande</button></div>':''));
  var b=document.getElementById('gCp');if(b)b.onclick=function(){copierG(m,b)}}

function aFacturer(g){return /Acceptée|À renvoyer/.test(g.statut)&&!g.facture&&!!g.pieces}
function factureGar(){var A=GAR.dos.filter(aFacturer),K=A.filter(function(g){return GCOCHE[g.id]!==false}),L=[];
  K.forEach(function(g){piecesDe(g.pieces).forEach(function(p){L.push({t:[p.ref,p.nom,'Garantie n° '+g.num,g.poele,'N° série '+g.sn,'Client '+g.client.toUpperCase(),'Intervention du '+g.date].join(' - '),px:prixDe(p)})})});
  var tot=L.reduce(function(s,x){return s+x.px},0),sans=L.filter(function(x){return !x.px}).length;
  fenetre('Facture à Edilkamin',(A.length?'<div class="sous">Une seule facture pour tous les dossiers cochés.</div>'+A.map(function(g){return '<label class="chk"><input type="checkbox" data-g="'+esc(g.id)+'" '+(GCOCHE[g.id]!==false?'checked':'')+'>'+esc(g.num+', '+g.client)+'</label>'}).join(''):'<div class="vide">Aucun dossier accepté à facturer.</div>')+
    L.map(function(x,i){return '<div class="item"><div class="txt" style="overflow-wrap:anywhere">'+esc(x.t)+'<div class="sous">1 × '+(x.px?eurC(x.px):'<b style="color:var(--rouge)">prix à compléter dans le dossier</b>')+'</div></div><button class="btn petit" data-c="'+i+'">Copier</button></div>'}).join('')+
    (L.length?'<p style="font-size:19px;font-weight:bold">Total HT : '+eurC(tot)+(sans?' <span style="font-size:14px;color:var(--rouge)">('+sans+' prix manquant'+(sans>1?'s':'')+')</span>':'')+'</p><div class="mini"><button class="btn rouge" id="gTout">Tout copier</button><input id="gNf" placeholder="N° de facture Sage" aria-label="N° de facture Sage"><button class="btn vert" id="gFait">Marquer comme facturés</button></div>':''));
  var z=document.getElementById('fenCorps');
  z.querySelectorAll('[data-g]').forEach(function(c){c.onchange=function(){GCOCHE[c.dataset.g]=c.checked;factureGar()}});
  z.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){copierG(L[b.dataset.c].t,b)}});
  if(!L.length)return;
  document.getElementById('gTout').onclick=function(){copierG(L.map(function(x){return x.t+'\t1\t'+eurC(x.px)}).join('\n')+'\nTotal HT\t\t'+eurC(tot),this)};
  document.getElementById('gFait').onclick=function(){var n=document.getElementById('gNf').value.trim(),b=this;if(!n){msg('Écris le numéro de la facture.');return}b.disabled=true;
    K.reduce(function(p,g){return p.then(function(){var h=Object.assign({},g);h.facture=n;if(h.statut==='Acceptée')h.statut='Facturée';return sauverGar(h)})},Promise.resolve()).then(function(){fermer();msg('Facture '+n+' notée.')}).catch(function(e){b.disabled=false;msg('Erreur : '+e.message)})}}

// la fiche s'affiche dans l'appli (pas de nouvelle fenêtre : sur téléphone on ne pouvait plus revenir)
function fermerFiche(){var f=document.getElementById('ficheR');if(f)f.remove();document.body.style.overflow=''}
function imprimerGar(l){var g=GAR.dos.filter(function(x){return x.l===l})[0];if(!g)return;fermerFiche();
  var P=piecesDe(g.pieces),f=document.createElement('div');f.id='ficheR';
  f.innerHTML='<style>#ficheR{position:fixed;inset:0;z-index:60;background:#fff;color:#111;overflow:auto;-webkit-overflow-scrolling:touch}#ficheR .barre{position:sticky;top:0;display:flex;gap:10px;background:#fff;border-bottom:1px solid #ccc;padding:calc(10px + env(safe-area-inset-top)) 16px 10px}#ficheR .barre button{flex:1;min-height:46px;font-size:16px}#ficheR .feuille{font:15px Arial,sans-serif;max-width:800px;margin:0 auto;padding:20px}#ficheR h1{font-size:22px;color:#111;margin:0 0 12px}#ficheR table{border-collapse:collapse;width:100%;margin:18px 0}#ficheR td,#ficheR th{border:1px solid #555;padding:8px;text-align:left;overflow-wrap:anywhere;color:#111;background:none}#ficheR p{line-height:1.6;margin:0 0 12px}@media print{body>*:not(#ficheR){display:none!important}#ficheR{position:static;overflow:visible}#ficheR .barre{display:none}#ficheR .feuille{max-width:none;padding:0}}</style>'+
  '<div class="barre"><button class="btn" id="fRet">‹ Retour</button><button class="btn rouge" id="fImp">Imprimer</button></div><div class="feuille"><h1>Renvoi sous garantie</h1><p><b>EURL MB ENERGIE</b>, 2 B rue d\'Amont, 39140 Bletterans<br>Tél. 03 84 44 08 38, code client Edilkamin 011207</p><p>Dossier Edilkamin : <b>'+esc(g.num||'à compléter')+'</b><br>Poêle : '+esc(g.poele)+', n° de série <b>'+esc(g.sn)+'</b><br>Client : '+esc([g.client,g.ville].filter(Boolean).join(', '))+'<br>Intervention du '+esc(g.date)+'</p><table><tr><th>Référence</th><th>Pièce</th><th>Panne</th><th>Qté</th></tr>'+
  (P.length?P.map(function(p){return '<tr><td>'+esc(p.ref)+'</td><td>'+esc(p.nom)+'</td><td>'+esc(p.panne)+'</td><td>1</td></tr>'}).join(''):'<tr><td>N° '+esc(g.sn)+'</td><td>Poêle complet '+esc(g.poele)+'</td><td>'+esc(g.note)+'</td><td>1</td></tr>')+'</table><p>Date du renvoi : ____ / ____ / ________</p><p>Signature :</p></div>';
  document.body.appendChild(f);document.body.style.overflow='hidden';
  document.getElementById('fRet').onclick=fermerFiche;document.getElementById('fImp').onclick=function(){window.print()}}
