// Questions supplémentaires pour que chaque chapitre puisse remplir à lui seul un sujet de 56 questions.
// P(id, chapitre, notion du cours, thème, [[vrai, faux, explication], ...]) : chaque ligne est une notion, posée en « exacte » ou en « fausse »,
// avec pour distracteurs les autres lignes du même thème.
{
const P = (id, ch, lie, theme, t) => t.forEach(([vrai, faux, e], k) => FAMILLES.push({ id: `${id}-${k + 1}`, ch, lie, aff: 1, n: 2, f: (r, s) => {
  const juste = s % 2 === 0, autres = r.mix(t.filter((_, i) => i !== k)).slice(0, 4);
  return [`${theme}, la proposition ${juste ? "exacte" : "fausse"} est :`, [juste ? vrai : faux, ...autres.map(x => x[juste ? 1 : 0])], `${e}<br>${juste ? "Les autres sont fausses. " + autres.map(x => x[2]).join(" ") : "Les quatre autres propositions sont exactes."}`];
} }));

/* ================= SCIENCES DE LA VIE ================= */
P("genie-e", "genie", "genie-outils", "À propos des enzymes du génie génétique", [
  ["Une enzyme de restriction reconnaît une séquence précise de l'ADN.", "Une enzyme de restriction coupe l'ADN à des endroits pris au hasard.", "Chaque enzyme de restriction a son site de reconnaissance, souvent palindromique."],
  ["La ligase crée des liaisons covalentes entre deux fragments d'ADN.", "La ligase sépare les deux brins de l'ADN.", "La ligase soude les fragments en rétablissant les liaisons phosphodiester."],
  ["La transcriptase inverse synthétise de l'ADN à partir d'un ARN.", "La transcriptase inverse synthétise une protéine à partir d'un ARNm.", "La transcriptase inverse, d'origine rétrovirale, copie l'ARNm en ADNc."],
  ["Les enzymes de restriction sont naturellement produites par des bactéries.", "Les enzymes de restriction sont naturellement produites par les globules rouges.", "Les bactéries utilisent les enzymes de restriction pour se défendre contre l'ADN des virus."],
  ["Deux ADN coupés par la même enzyme de restriction à bouts collants ont des extrémités complémentaires.", "Deux ADN coupés par la même enzyme de restriction ne peuvent jamais s'associer.", "La même enzyme de restriction laisse les mêmes bouts cohésifs, qui s'apparient."],
  ["L'ADN polymérase permet d'obtenir un ADNc double brin à partir d'un ADNc simple brin.", "L'ADN polymérase assemble des acides aminés.", "L'ADN polymérase assemble des désoxyribonucléotides le long d'un brin matrice."]]);
P("genie-p", "genie", "genie-outils", "À propos des plasmides et des bactéries", [
  ["Un plasmide est une petite molécule d'ADN circulaire.", "Un plasmide est une protéine de la membrane bactérienne.", "Le plasmide est un ADN circulaire de petite taille, distinct du chromosome bactérien."],
  ["Un plasmide se réplique indépendamment du chromosome bactérien.", "Un plasmide ne peut pas se répliquer dans une bactérie.", "Le plasmide possède sa propre origine de réplication."],
  ["Un plasmide recombiné contient de l'ADN provenant de deux origines différentes.", "Un plasmide recombiné ne contient que de l'ADN bactérien.", "Le plasmide recombiné porte en plus le gène d'intérêt."],
  ["Le clonage d'une bactérie transformée multiplie aussi le gène d'intérêt.", "Le clonage d'une bactérie transformée fait disparaître le gène d'intérêt.", "À chaque division de la bactérie, le plasmide et le gène inséré sont copiés."],
  ["Sur un milieu contenant un antibiotique, seules les bactéries résistantes se développent.", "Sur un milieu contenant un antibiotique, seules les bactéries sensibles se développent.", "L'antibiotique élimine les bactéries qui n'ont pas reçu le gène de résistance."],
  ["Une sonde moléculaire marquée permet de repérer les bactéries qui portent le gène recherché.", "Une sonde moléculaire marquée sert à couper le plasmide.", "La sonde est un brin complémentaire du gène, qui s'hybride avec lui."]]);
P("genie-t", "genie", "genie-applis", "À propos de la transgenèse", [
  ["Un organisme transgénique porte un gène provenant d'un autre organisme.", "Un organisme transgénique a perdu tous ses gènes d'origine.", "La transgenèse ajoute un gène étranger au génome de l'hôte."],
  ["La transgenèse est possible car le code génétique est universel.", "La transgenèse est possible car chaque espèce a son propre code génétique.", "Le même codon désigne le même acide aminé chez presque tous les êtres vivants."],
  ["Une bactérie transformée peut produire l'insuline humaine.", "Une bactérie transformée ne peut fabriquer que des protéines bactériennes.", "Le gène humain inséré est exprimé par la machinerie de la bactérie."],
  ["Agrobacterium tumefaciens est une bactérie du sol utilisée comme vecteur chez les plantes.", "Agrobacterium tumefaciens est un virus qui infecte l'Homme.", "Agrobacterium est une bactérie qui transfère naturellement de l'ADN aux cellules végétales."],
  ["Le plasmide Ti utilisé comme vecteur est privé de ses gènes responsables de la tumeur.", "Le plasmide Ti utilisé comme vecteur doit garder ses gènes responsables de la tumeur.", "On remplace les gènes tumoraux de l'ADN-T par le gène d'intérêt."],
  ["Une plante entière peut être régénérée à partir d'une cellule végétale transformée.", "Une cellule végétale transformée ne peut plus jamais se diviser.", "La culture in vitro permet de régénérer une plante dont toutes les cellules portent le gène."]]);
P("genie-c", "genie", "genie-applis", "À propos des étapes de production d'une protéine par génie génétique", [
  ["L'ARNm est extrait de cellules qui expriment le gène recherché.", "L'ARNm est extrait de cellules qui n'expriment pas le gène recherché.", "L'ARNm d'un gène n'existe que dans les cellules où ce gène s'exprime."],
  ["L'ADNc ne contient pas d'introns.", "L'ADNc contient tous les introns du gène.", "L'ADNc est la copie de l'ARNm mature, dont les introns ont été retirés."],
  ["Le gène et le plasmide sont coupés avant d'être liés par la ligase.", "Le gène et le plasmide sont liés par la ligase avant toute coupure.", "Il faut d'abord ouvrir le plasmide, puis souder le gène avec la ligase."],
  ["Un promoteur reconnu par l'hôte est nécessaire à l'expression du gène inséré.", "Un gène inséré s'exprime toujours, même sans promoteur.", "L'ARN polymérase de l'hôte doit se fixer sur un promoteur qu'elle reconnaît."],
  ["La culture des bactéries en fermenteur fournit une grande quantité de protéine.", "La culture en fermenteur sert à détruire la protéine produite.", "La multiplication rapide des bactéries permet une production industrielle."],
  ["La protéine produite doit être extraite puis purifiée avant son utilisation médicale.", "La protéine produite est utilisée avec les bactéries vivantes, sans purification.", "La purification élimine les composants bactériens."],
  ["L'hormone de croissance humaine peut être produite par des bactéries recombinées.", "L'hormone de croissance humaine ne peut être obtenue que sur des cadavres.", "Les bactéries recombinées ont remplacé l'extraction à partir d'hypophyses."]]);

P("soi-m", "soi", "soi-cmh", "À propos des molécules du CMH", [
  ["Les molécules du CMH sont des glycoprotéines membranaires.", "Les molécules du CMH sont des acides nucléiques du noyau.", "Les molécules du CMH sont des glycoprotéines portées par la membrane plasmique."],
  ["Les hématies humaines ne portent pas de molécules HLA de classe I en quantité notable.", "Les hématies humaines sont les cellules les plus riches en molécules HLA de classe II.", "Les molécules de classe I sont portées par les cellules nucléées, ce que l'hématie n'est pas."],
  ["Une molécule du CMH présente un fragment peptidique à la surface de la cellule.", "Une molécule du CMH sécrète des anticorps.", "Le CMH expose des peptides issus de protéines de la cellule ou d'un antigène."],
  ["Le CMH de classe I présente les peptides aux lymphocytes T8.", "Le CMH de classe I présente les peptides aux hématies.", "Classe I avec T8, classe II avec T4."],
  ["Le CMH de classe II présente les peptides aux lymphocytes T4.", "Le CMH de classe II présente les peptides aux plaquettes.", "Le récepteur CD4 des lymphocytes T4 se lie au CMH de classe II."],
  ["Les molécules HLA de classe I comprennent une chaîne lourde et la β2-microglobuline.", "Les molécules HLA de classe I sont formées d'une seule molécule d'ADN.", "La classe I associe une chaîne α à la β2-microglobuline."]]);
P("soi-g", "soi", "soi-cmh", "À propos de la génétique du système HLA", [
  ["Les gènes HLA sont étroitement liés sur un même chromosome.", "Les gènes HLA sont répartis sur les 23 paires de chromosomes.", "Les gènes HLA sont groupés sur le chromosome 6."],
  ["Un enfant reçoit un haplotype HLA de chacun de ses parents.", "Un enfant reçoit ses deux haplotypes HLA de sa mère.", "Un haplotype vient du père, l'autre de la mère."],
  ["Deux frères ont environ une chance sur quatre d'être HLA identiques.", "Deux frères sont toujours HLA identiques.", "Il y a 4 combinaisons d'haplotypes parentaux, donc 1/4 de chances d'avoir la même (hors crossing-over)."],
  ["Les allèles HLA sont codominants.", "Un seul des deux allèles HLA s'exprime chez un hétérozygote.", "Chaque allèle HLA présent s'exprime à la surface des cellules."],
  ["De vrais jumeaux ont le même système HLA.", "De vrais jumeaux ont des systèmes HLA différents.", "Les vrais jumeaux ont le même patrimoine génétique."],
  ["Chaque gène HLA possède de nombreux allèles dans la population.", "Chaque gène HLA possède un seul allèle dans la population.", "Le polyallélisme rend très rare l'identité HLA entre deux inconnus."]]);
P("soi-r", "soi", "soi-cmh", "À propos des greffes", [
  ["Une autogreffe est normalement acceptée.", "Une autogreffe est toujours rejetée.", "Le greffon d'une autogreffe vient du receveur lui-même : c'est du soi."],
  ["Le rejet d'une allogreffe est dû à la reconnaissance du non-soi.", "Le rejet d'une allogreffe est dû à une carence en vitamines.", "Les molécules du CMH du donneur sont reconnues comme étrangères."],
  ["Un second greffon du même donneur est rejeté plus vite que le premier.", "Un second greffon du même donneur est toujours accepté.", "La première greffe a créé une mémoire immunitaire."],
  ["Les lymphocytes T jouent un rôle essentiel dans le rejet des greffes.", "Les plaquettes sont les principales responsables du rejet des greffes.", "Un animal sans thymus, donc sans lymphocytes T, ne rejette pas la greffe."],
  ["Un traitement immunosuppresseur diminue le risque de rejet.", "Un traitement immunosuppresseur accélère le rejet.", "L'immunosuppresseur affaiblit la réponse dirigée contre le greffon."],
  ["Plus les systèmes HLA sont proches, plus la greffe a de chances de réussir.", "Plus les systèmes HLA sont différents, plus la greffe a de chances de réussir.", "La compatibilité HLA limite la reconnaissance du greffon comme non-soi."]]);
P("soi-s", "soi", "soi-abo", "À propos des groupes sanguins ABO et Rhésus", [
  ["Les antigènes A et B sont portés par la membrane des hématies.", "Les antigènes A et B sont dissous dans le plasma uniquement.", "Les marqueurs ABO (agglutinogènes) sont sur la membrane des globules rouges."],
  ["Le plasma d'une personne du groupe O contient des anticorps anti-A et anti-B.", "Le plasma d'une personne du groupe O ne contient ni anti-A ni anti-B.", "Le groupe O n'a aucun des deux antigènes, donc possède les deux anticorps."],
  ["Les hématies du groupe O peuvent être données aux receveurs A, B et AB de même Rhésus.", "Les hématies du groupe AB peuvent être données à tous les receveurs.", "Les hématies O ne portent ni A ni B : elles ne sont pas agglutinées."],
  ["Les marqueurs A et B sont obtenus à partir de la substance H.", "Les marqueurs A et B n'ont aucun rapport avec la substance H.", "Une enzyme ajoute un sucre différent à la substance H selon l'allèle A ou B."],
  ["Une personne Rhésus positif possède l'antigène D sur ses hématies.", "Une personne Rhésus positif possède naturellement des anticorps anti-D.", "Rh+ signifie présence de l'antigène D sur les hématies."],
  ["Les allèles A et B sont codominants et l'allèle O est récessif.", "L'allèle O est dominant sur les allèles A et B.", "Le génotype AB donne le groupe AB ; il faut deux allèles O pour être du groupe O."],
  ["Deux parents de groupes A et B peuvent avoir un enfant du groupe O.", "Deux parents du groupe O peuvent avoir un enfant du groupe AB.", "Si les parents sont A//O et B//O, l'enfant peut recevoir les deux allèles O."]]);

P("defense-i", "defense", "defense-mecanismes", "À propos de l'immunité innée", [
  ["La réaction inflammatoire est une réponse rapide et non spécifique.", "La réaction inflammatoire est propre à un seul antigène.", "L'inflammation se déroule de la même façon quel que soit l'agresseur."],
  ["L'histamine provoque une vasodilatation locale.", "L'histamine provoque l'arrêt de la circulation sanguine.", "La vasodilatation cause rougeur et chaleur."],
  ["La diapédèse est le passage des leucocytes à travers la paroi des capillaires.", "La diapédèse est la production d'anticorps par les plasmocytes.", "Par diapédèse, les phagocytes quittent le sang pour le tissu infecté."],
  ["La peau et les muqueuses forment une barrière naturelle.", "La peau laisse entrer librement les microbes.", "La peau et les muqueuses sont la première ligne de défense."],
  ["Les granulocytes neutrophiles et les macrophages sont des phagocytes.", "Les hématies sont les principaux phagocytes.", "La phagocytose est assurée surtout par les neutrophiles et les macrophages."],
  ["La phagocytose commence par l'adhésion du microbe à la membrane du phagocyte.", "La phagocytose commence par le rejet des débris du microbe.", "Étapes de la phagocytose : adhésion, ingestion, digestion, rejet des débris."]]);
P("defense-h", "defense", "defense-acteurs", "À propos de l'immunité à médiation humorale", [
  ["Les plasmocytes proviennent de la différenciation des lymphocytes B.", "Les plasmocytes proviennent de la différenciation des lymphocytes T8.", "Le LB activé se multiplie puis se différencie en plasmocytes."],
  ["Un anticorps est formé de deux chaînes lourdes et de deux chaînes légères.", "Un anticorps est formé d'une seule chaîne polypeptidique.", "L'immunoglobuline compte 4 chaînes reliées par des ponts disulfure."],
  ["Une molécule d'IgG possède deux sites identiques de fixation de l'antigène.", "Une molécule d'IgG possède cinq sites différents de fixation de l'antigène.", "L'IgG a deux sites de fixation, un au bout de chaque bras du Y."],
  ["La formation du complexe immun facilite la phagocytose de l'antigène.", "La formation du complexe immun empêche toute phagocytose.", "Les phagocytes fixent la partie constante de l'anticorps : c'est l'opsonisation."],
  ["Les lymphocytes B mémoire ont une longue durée de vie.", "Les lymphocytes B mémoire meurent quelques heures après leur formation.", "Les cellules mémoire expliquent la rapidité de la réponse secondaire."],
  ["Le transfert de sérum peut transmettre une immunité humorale.", "Le transfert de sérum ne peut transmettre aucune immunité.", "Les anticorps sont dans le sérum : l'immunité humorale se transfère avec lui."]]);
P("defense-c", "defense", "defense-acteurs", "À propos de l'immunité à médiation cellulaire", [
  ["Les lymphocytes T cytotoxiques proviennent de la différenciation des T8.", "Les lymphocytes T cytotoxiques proviennent de la différenciation des hématies.", "Le T8 activé se multiplie puis se différencie en LTc."],
  ["Un lymphocyte T reconnaît un peptide associé à une molécule du CMH.", "Un lymphocyte T reconnaît un antigène libre, sans molécule du CMH.", "Le récepteur T effectue une double reconnaissance : peptide et CMH."],
  ["La perforine forme des canaux dans la membrane de la cellule cible.", "La perforine répare la membrane de la cellule cible.", "Les canaux de perforine permettent l'entrée des granzymes et la mort de la cellule."],
  ["Le lymphocyte T cytotoxique tue la cellule cible par contact direct.", "Le lymphocyte T cytotoxique tue la cellule cible en sécrétant des anticorps.", "Seuls les plasmocytes sécrètent des anticorps ; le LTc agit par contact."],
  ["Le récepteur T est une molécule membranaire à deux chaînes, α et β.", "Le récepteur T est un anticorps circulant dans le plasma.", "Le TCR reste fixé à la membrane du lymphocyte T."],
  ["L'immunité contre le bacille de Koch se transfère par des lymphocytes T.", "L'immunité contre le bacille de Koch se transfère surtout par le sérum.", "La défense contre le bacille de Koch est surtout à médiation cellulaire."]]);
P("defense-o", "defense", "defense-acteurs", "À propos des cellules et organes immunitaires", [
  ["La moelle osseuse produit les cellules souches de tous les lymphocytes.", "Les lymphocytes sont produits par les reins.", "Tous les lymphocytes naissent dans la moelle osseuse."],
  ["Les lymphocytes B deviennent immunocompétents dans la moelle osseuse.", "Les lymphocytes B deviennent immunocompétents dans le foie de l'adulte.", "LB : moelle osseuse ; LT : thymus."],
  ["Les ganglions lymphatiques et la rate sont des organes lymphoïdes secondaires.", "Le thymus et la moelle osseuse sont des organes lymphoïdes secondaires.", "Le thymus et la moelle sont primaires ; la rencontre avec l'antigène a lieu dans les organes secondaires."],
  ["Un macrophage peut présenter des fragments d'antigène aux T4.", "Un macrophage sécrète des anticorps spécifiques.", "Le macrophage est une cellule présentatrice d'antigène."],
  ["La sélection clonale désigne le choix des lymphocytes qui reconnaissent l'antigène.", "La sélection clonale active tous les lymphocytes sans distinction.", "Seuls les clones dont le récepteur correspond à l'antigène sont activés."]]);

P("sida-v", "sida", "sida-vih", "À propos du VIH", [
  ["Le VIH est un rétrovirus dont le génome est de l'ARN.", "Le VIH est une bactérie dont le génome est de l'ADN.", "Le VIH est un virus à ARN, copié en ADN par la transcriptase inverse."],
  ["La protéine gp120 du VIH se fixe sur le récepteur CD4.", "La protéine gp120 du VIH se fixe sur l'hémoglobine.", "La gp120 de l'enveloppe se lie au CD4 des lymphocytes T4."],
  ["L'ADN proviral s'intègre au génome de la cellule hôte.", "L'ADN proviral reste toujours dans le plasma sanguin.", "L'intégrase insère l'ADN viral dans un chromosome de la cellule."],
  ["Les macrophages peuvent être infectés par le VIH.", "Les hématies sont les principales cellules infectées par le VIH.", "Les macrophages portent aussi le récepteur CD4."],
  ["Le VIH peut se transmettre de la mère à l'enfant.", "Le VIH se transmet par une simple poignée de main.", "Les trois voies sont : sexuelle, sanguine et de la mère à l'enfant."],
  ["La protéase virale intervient dans la maturation des nouveaux virus.", "La protéase virale transforme l'ARN en ADN.", "La protéase découpe les polyprotéines virales ; c'est la transcriptase inverse qui copie l'ARN."]]);
P("sida-e", "sida", "sida-vih", "À propos de l'évolution de l'infection par le VIH", [
  ["Pendant la phase asymptomatique, le virus continue à se multiplier.", "Pendant la phase asymptomatique, le virus a disparu de l'organisme.", "L'absence de symptômes ne signifie pas l'absence de virus."],
  ["Les anticorps anti-VIH ne sont détectables que quelques semaines après la contamination.", "Les anticorps anti-VIH sont détectables une heure après la contamination.", "Ce délai est la fenêtre de séroconversion."],
  ["Le test ELISA recherche les anticorps dirigés contre le VIH.", "Le test ELISA compte les globules rouges.", "ELISA dépiste les anticorps, le Western blot confirme."],
  ["La chute des T4 affaiblit les immunités humorale et cellulaire.", "La chute des T4 n'a aucun effet sur l'immunité.", "Les T4 activent les LB et les T8 par leurs interleukines."],
  ["Les trithérapies réduisent la quantité de virus sans l'éliminer totalement.", "Les trithérapies éliminent définitivement tout le virus en un jour.", "Le provirus intégré persiste dans des cellules réservoirs."],
  ["Les maladies opportunistes sont dues à des microbes profitant du déficit immunitaire.", "Les maladies opportunistes touchent surtout les personnes à immunité normale.", "Ces microbes sont habituellement contrôlés par un système immunitaire sain."]]);
P("sida-a", "sida", "sida-aides", "À propos de l'allergie", [
  ["Le premier contact avec l'allergène sensibilise l'organisme sans provoquer de symptômes.", "Le premier contact avec l'allergène provoque toujours un choc grave.", "La sensibilisation prépare la réaction du second contact."],
  ["Les IgE se fixent sur la membrane des mastocytes.", "Les IgE se fixent sur la membrane des hématies pour les détruire.", "Les mastocytes et les basophiles portent des récepteurs aux IgE."],
  ["Le second contact entraîne la dégranulation des mastocytes.", "Le second contact entraîne la disparition de toutes les IgE sans autre effet.", "L'allergène relie les IgE fixées, ce qui libère l'histamine."],
  ["Les antihistaminiques atténuent les symptômes de l'allergie immédiate.", "Les antihistaminiques aggravent les symptômes de l'allergie immédiate.", "Ils bloquent l'action de l'histamine."],
  ["Le choc anaphylactique est une réaction allergique généralisée et grave.", "Le choc anaphylactique est une réaction locale sans danger.", "La chute brutale de la pression artérielle peut être mortelle."],
  ["Un allergène est un antigène inoffensif pour la plupart des personnes.", "Un allergène est toujours une bactérie mortelle.", "Le pollen ou les acariens, par exemple, ne sont pas dangereux en eux-mêmes."]]);
P("sida-s", "sida", "sida-aides", "À propos des vaccins, des sérums et des greffes de moelle", [
  ["Un vaccin contient un antigène qui a perdu son pouvoir pathogène.", "Un vaccin contient des anticorps prêts à agir.", "Le vaccin garde le pouvoir immunogène ; les anticorps tout prêts sont dans un sérum."],
  ["La vaccination a surtout un but préventif.", "La vaccination protège en quelques minutes.", "La réponse au vaccin demande plusieurs jours à plusieurs semaines."],
  ["La sérothérapie apporte des anticorps spécifiques déjà formés.", "La sérothérapie apporte des cellules mémoire durables.", "Les anticorps injectés sont éliminés progressivement : la protection est passagère."],
  ["Un rappel de vaccin renforce la mémoire immunitaire.", "Un rappel de vaccin efface la mémoire immunitaire.", "Le rappel déclenche une réponse secondaire plus intense."],
  ["La greffe de moelle osseuse peut traiter certains déficits immunitaires.", "La greffe de moelle osseuse supprime la production de lymphocytes normaux.", "Elle fournit des cellules souches capables de donner des lymphocytes."],
  ["Un sérum peut être utilisé en urgence chez une personne non vaccinée.", "Un sérum n'agit qu'après plusieurs mois.", "L'effet du sérum est immédiat, d'où son usage contre le tétanos par exemple."]]);

P("muscle-s", "muscle", "muscle-structure", "À propos de la structure du muscle squelettique", [
  ["Une fibre musculaire squelettique est une cellule à plusieurs noyaux.", "Une fibre musculaire squelettique est une cellule sans noyau.", "La fibre provient de la fusion de plusieurs cellules : elle a de nombreux noyaux."],
  ["Les filaments épais sont constitués de myosine.", "Les filaments épais sont constitués d'actine.", "Filaments épais : myosine ; filaments fins : actine, tropomyosine, troponine."],
  ["Le réticulum sarcoplasmique stocke les ions calcium.", "Le réticulum sarcoplasmique stocke le glycogène et l'ADN.", "L'excitation libère le Ca²⁺ du réticulum sarcoplasmique."],
  ["La strie Z se trouve au milieu de la bande claire.", "La strie Z se trouve au milieu de la bande sombre.", "La bande I est coupée en deux par la strie Z ; la zone H est au milieu de la bande A."],
  ["La bande sombre contient des filaments d'actine et de myosine.", "La bande claire contient des filaments de myosine.", "La bande I ne contient que de l'actine ; la bande A contient la myosine et une partie de l'actine."],
  ["Un muscle est formé de faisceaux de fibres musculaires.", "Un muscle est formé d'une seule myofibrille géante.", "Muscle, faisceaux, fibres, myofibrilles : l'organisation est emboîtée."]]);
P("muscle-g", "muscle", "muscle-contraction", "À propos de l'enregistrement de la contraction musculaire", [
  ["La secousse musculaire comprend une phase de latence, une contraction et un relâchement.", "La secousse musculaire ne comprend qu'une phase de relâchement.", "Le myogramme d'une secousse montre trois phases."],
  ["Le relâchement dure plus longtemps que la contraction.", "Le relâchement est plus court que la phase de latence.", "Dans une secousse, le relâchement est la phase la plus longue."],
  ["Une excitation d'intensité inférieure au seuil ne provoque pas de contraction.", "Toute excitation, même très faible, provoque une contraction.", "Il faut atteindre la rhéobase (seuil) pour obtenir une réponse."],
  ["Des excitations très rapprochées donnent un tétanos parfait.", "Des excitations très espacées donnent un tétanos parfait.", "Le tétanos parfait exige que chaque excitation tombe pendant la contraction précédente."],
  ["L'amplitude de la réponse du muscle entier augmente avec le nombre de fibres recrutées.", "L'amplitude de la réponse du muscle entier ne dépend jamais de l'intensité d'excitation.", "Une intensité plus forte recrute plus de fibres, jusqu'au maximum."],
  ["Le tétanos imparfait donne un tracé en plateau ondulé.", "Le tétanos imparfait donne un tracé parfaitement plat et nul.", "Dans le tétanos imparfait, la fusion des secousses est incomplète."]]);
P("muscle-m", "muscle", "muscle-contraction", "À propos du mécanisme de la contraction", [
  ["L'hydrolyse de l'ATP fournit l'énergie du pivotement des têtes de myosine.", "Le pivotement des têtes de myosine se fait sans aucune énergie.", "L'énergie libérée par l'ATP est convertie en énergie mécanique."],
  ["Au repos, la tropomyosine masque les sites de fixation de la myosine.", "Au repos, la tropomyosine détruit les filaments d'actine.", "Le Ca²⁺ fixé à la troponine déplace la tropomyosine et démasque les sites."],
  ["Pendant la contraction, les filaments d'actine glissent entre ceux de myosine.", "Pendant la contraction, les filaments de myosine se raccourcissent de moitié.", "Les filaments gardent leur longueur : ils glissent les uns par rapport aux autres."],
  ["Le retour du calcium dans le réticulum permet le relâchement.", "Le relâchement exige une hausse du calcium dans le hyaloplasme.", "Le pompage du Ca²⁺ vers le réticulum consomme de l'ATP."],
  ["La zone H se réduit pendant la contraction.", "La zone H s'allonge pendant la contraction.", "L'actine pénètre vers le centre du sarcomère, ce qui réduit la zone H."],
  ["La rigidité cadavérique s'explique par l'absence d'ATP.", "La rigidité cadavérique s'explique par un excès d'ATP.", "Sans ATP, les têtes de myosine ne se détachent plus de l'actine."]]);
P("muscle-e", "muscle", "muscle-contraction", "À propos de l'énergie du muscle", [
  ["La phosphocréatine régénère l'ATP sans dioxygène.", "La phosphocréatine ne régénère l'ATP qu'en présence de dioxygène.", "Phosphocréatine + ADP donne créatine + ATP : la voie est anaérobie et sans lactate."],
  ["La chaleur retardée est liée surtout aux réactions d'oxydation respiratoire.", "La chaleur retardée n'apparaît qu'en absence totale de dioxygène.", "Sans dioxygène, la chaleur retardée devient presque nulle."],
  ["La chaleur initiale est libérée pendant la contraction et le relâchement.", "La chaleur initiale est libérée plusieurs heures après la contraction.", "La chaleur initiale accompagne la secousse elle-même."],
  ["Un effort bref et intense produit du lactate.", "Un effort bref et intense ne consomme pas de glycogène.", "La fermentation lactique complète la respiration quand le dioxygène manque."],
  ["Les efforts longs et modérés utilisent surtout la respiration.", "Les efforts longs et modérés utilisent surtout la phosphocréatine.", "La réserve de phosphocréatine est épuisée en quelques secondes."],
  ["Le stock d'ATP du muscle est faible et doit être renouvelé en permanence.", "Le stock d'ATP du muscle suffit à plusieurs heures d'effort.", "L'ATP disponible ne couvre que quelques secondes d'effort intense."]]);

P("energie-m", "energie", "energie-krebs", "À propos de la respiration cellulaire", [
  ["La respiration oxyde complètement le glucose en CO₂ et H₂O.", "La respiration transforme le glucose en éthanol.", "L'oxydation complète libère bien plus d'énergie que la fermentation."],
  ["Le pyruvate est transformé en acétyl-CoA dans la mitochondrie.", "Le pyruvate est transformé en acétyl-CoA dans le noyau.", "La décarboxylation oxydative du pyruvate a lieu dans la matrice."],
  ["Le NADH,H⁺ cède ses électrons à la chaîne respiratoire.", "Le NADH,H⁺ est l'accepteur final des électrons.", "L'accepteur final est le dioxygène."],
  ["Le cyanure, qui bloque la chaîne respiratoire, arrête la consommation de dioxygène.", "Le cyanure augmente la consommation de dioxygène.", "Si les électrons ne circulent plus, le dioxygène n'est plus réduit."],
  ["La matrice mitochondriale est moins riche en protons que l'espace intermembranaire pendant la respiration.", "Les protons s'accumulent dans la matrice pendant la respiration.", "La chaîne pompe les H⁺ de la matrice vers l'espace intermembranaire."],
  ["La glycolyse donne deux molécules de pyruvate par glucose.", "La glycolyse donne six molécules de pyruvate par glucose.", "Le glucose (6 C) est scindé en deux pyruvates (3 C)."],
  ["Le rendement énergétique de la fermentation est bien plus faible que celui de la respiration.", "La fermentation fournit plus d'ATP que la respiration.", "2 ATP contre 36 à 38 ATP par glucose."],
  ["La fermentation laisse un résidu organique encore riche en énergie.", "La fermentation ne laisse aucun résidu organique.", "L'éthanol et le lactate contiennent encore de l'énergie chimique."]]);

P("meiose-p", "meiose", "meiose-brassage", "À propos de la méiose", [
  ["La méiose comporte deux divisions successives.", "La méiose comporte une seule division.", "Une division réductionnelle est suivie d'une division équationnelle."],
  ["La première division sépare les chromosomes homologues.", "La première division sépare les chromatides sœurs.", "Les chromatides se séparent à l'anaphase II."],
  ["Les bivalents se forment pendant la prophase I.", "Les bivalents se forment pendant la télophase II.", "L'appariement des homologues a lieu en prophase I."],
  ["Le crossing-over échange des fragments entre chromatides homologues.", "Le crossing-over a lieu pendant l'anaphase II.", "Les chiasmas et les échanges se produisent en prophase I."],
  ["La méiose n'est précédée que d'une seule réplication de l'ADN.", "L'ADN est répliqué entre les deux divisions de la méiose.", "Il n'y a pas de phase S entre les deux divisions."],
  ["Une cellule mère diploïde donne quatre cellules haploïdes.", "Une cellule mère diploïde donne deux cellules diploïdes.", "Deux divisions successives donnent quatre cellules à n chromosomes."],
  ["La quantité d'ADN d'un gamète est le quart de celle de la cellule mère après réplication.", "La quantité d'ADN d'un gamète est le double de celle de la cellule mère après réplication.", "La quantité passe de 2q à q, puis à q/2."]]);
P("meiose-f", "meiose", "meiose-brassage", "À propos de la fécondation et du brassage", [
  ["La fécondation rétablit la diploïdie.", "La fécondation divise par deux le nombre de chromosomes.", "n + n = 2n : la fécondation compense la méiose."],
  ["Le brassage interchromosomique a lieu à l'anaphase I.", "Le brassage interchromosomique a lieu pendant la phase S.", "Les homologues de chaque paire se répartissent au hasard à l'anaphase I."],
  ["Le brassage intrachromosomique concerne des gènes liés.", "Le brassage intrachromosomique concerne des gènes portés par des chromosomes différents.", "Le brassage intrachromosomique résulte du crossing-over au sein d'une paire d'homologues."],
  ["La fécondation amplifie la diversité produite par la méiose.", "La fécondation supprime la diversité produite par la méiose.", "La rencontre au hasard des gamètes multiplie les combinaisons."],
  ["L'œuf reçoit un chromosome de chaque paire de chacun des parents.", "L'œuf reçoit tous ses chromosomes d'un seul parent.", "Chaque gamète apporte un lot haploïde."],
  ["Un gamète humain normal contient 23 chromosomes.", "Un gamète humain normal contient 46 chromosomes.", "Chez l'Homme, 2n = 46, donc n = 23."]]);

P("mendel-v", "mendel", "mendel-proportions", "À propos de l'hérédité mendélienne", [
  ["Le croisement de deux lignées pures différentes donne une F1 homogène.", "Le croisement de deux lignées pures différentes donne une F1 très hétérogène.", "C'est la première loi de Mendel : uniformité des hybrides."],
  ["Un individu hétérozygote possède deux allèles différents d'un gène.", "Un individu hétérozygote possède deux allèles identiques d'un gène.", "Deux allèles identiques définissent l'homozygote."],
  ["Un test-cross consiste à croiser un individu avec un homozygote récessif.", "Un test-cross consiste à croiser deux hétérozygotes.", "Le parent récessif révèle directement les gamètes de l'individu testé."],
  ["En codominance, l'hétérozygote a un phénotype différent des deux homozygotes.", "En codominance, l'hétérozygote a toujours le phénotype récessif.", "Les deux allèles s'expriment chez l'hétérozygote."],
  ["Un allèle létal à l'état homozygote donne des proportions 2/3 et 1/3.", "Un allèle létal à l'état homozygote donne toujours des proportions 9, 3, 3, 1.", "Un quart de la descendance disparaît, il reste 2/3 et 1/3."],
  ["Un gamète ne contient qu'un seul allèle de chaque gène autosomal.", "Un gamète contient les deux allèles de chaque gène.", "Loi de pureté des gamètes : les allèles se séparent à la méiose."]]);
P("mendel-l", "mendel", "mendel-carte", "À propos des gènes liés et indépendants", [
  ["Deux gènes indépendants donnent 4 phénotypes équiprobables au test-cross.", "Deux gènes indépendants donnent toujours 2 phénotypes au test-cross.", "Les quatre types de gamètes de la F1 sont produits à 25 % chacun."],
  ["Des gènes liés donnent plus de phénotypes parentaux que de recombinés.", "Des gènes liés donnent plus de recombinés que de parentaux.", "Les recombinés proviennent seulement des crossing-over."],
  ["La distance entre deux gènes se calcule à partir du pourcentage de recombinés.", "La distance entre deux gènes se calcule à partir du pourcentage de parentaux dominants.", "1 % de recombinés correspond à 1 centimorgan."],
  ["Plus deux gènes liés sont éloignés, plus les recombinaisons sont fréquentes.", "Plus deux gènes liés sont proches, plus les recombinaisons sont fréquentes.", "La probabilité d'un crossing-over entre eux augmente avec la distance."],
  ["Une liaison absolue ne donne aucun phénotype recombiné.", "Une liaison absolue donne 50 % de recombinés.", "Sans crossing-over entre les gènes, seuls les gamètes parentaux se forment."],
  ["Un résultat différent selon le sens du croisement fait penser à un gène lié au sexe.", "Un gène lié au sexe donne toujours le même résultat dans les croisements réciproques.", "Les croisements réciproques diffèrent quand le gène est porté par X."]]);

P("humaine-m", "humaine", "humaine-risque", "À propos de la transmission des maladies héréditaires", [
  ["Une maladie autosomale récessive peut toucher un enfant de parents sains.", "Une maladie autosomale dominante ne touche que des homozygotes.", "Deux parents sains hétérozygotes peuvent transmettre chacun l'allèle récessif."],
  ["Un homme transmet son chromosome X à toutes ses filles.", "Un homme transmet son chromosome X à tous ses fils.", "Le père donne Y à ses fils et X à ses filles."],
  ["Une fille atteinte d'une maladie récessive liée à X a un père atteint.", "Une fille atteinte d'une maladie récessive liée à X a toujours un père sain.", "Elle a reçu un X muté de chacun de ses parents."],
  ["Une maladie dominante entièrement pénétrante est présente à chaque génération touchée.", "Une maladie dominante entièrement pénétrante se transmet par des parents sains.", "Tout malade a alors au moins un parent malade, hors mutation nouvelle."],
  ["Les mariages consanguins augmentent le risque de maladies récessives.", "Les mariages consanguins suppriment le risque de maladies récessives.", "Deux parents apparentés ont plus de chances de porter le même allèle rare."],
  ["Un gène porté par la partie propre de Y ne se transmet que de père en fils.", "Un gène porté par la partie propre de Y se transmet surtout aux filles.", "Les filles ne reçoivent pas le chromosome Y."],
  ["L'hémophilie touche surtout les garçons.", "L'hémophilie touche surtout les filles.", "Le garçon n'a qu'un X : un seul allèle muté suffit."]]);
P("humaine-c", "humaine", "humaine-caryotype", "À propos des anomalies chromosomiques", [
  ["Un individu atteint de trisomie 21 libre possède 47 chromosomes.", "Un individu atteint de trisomie 21 libre possède 45 chromosomes.", "Il y a un chromosome 21 en plus : 46 + 1."],
  ["Le syndrome du cri du chat est dû à une délétion du bras court du chromosome 5.", "Le syndrome du cri du chat est dû à un chromosome X en plus.", "La perte d'un fragment du chromosome 5 cause ce syndrome."],
  ["Une translocation équilibrée ne modifie pas le phénotype du porteur, en général.", "Une translocation équilibrée provoque toujours une trisomie chez le porteur.", "Le matériel génétique est complet, seulement déplacé ; le risque concerne la descendance."],
  ["Le risque de trisomie 21 augmente avec l'âge de la mère.", "Le risque de trisomie 21 diminue avec l'âge de la mère.", "Les non-disjonctions sont plus fréquentes avec l'âge maternel."],
  ["Une femme atteinte du syndrome de Turner n'a qu'un seul chromosome X.", "Une femme atteinte du syndrome de Turner a trois chromosomes X.", "Le caryotype du syndrome de Turner est 45, X."],
  ["Une non-disjonction peut se produire en première ou en deuxième division de méiose.", "Une non-disjonction ne peut se produire que pendant la phase S.", "Elle touche les homologues en division I, les chromatides en division II."]]);
P("humaine-d", "humaine", "humaine-caryotype", "À propos des moyens d'étude de la génétique humaine", [
  ["Un arbre généalogique permet de suivre la transmission d'un caractère dans une famille.", "Un arbre généalogique permet de compter les chromosomes d'une cellule.", "Le nombre de chromosomes se lit sur un caryotype."],
  ["Le caryotype est réalisé sur des cellules bloquées en métaphase.", "Le caryotype est réalisé sur des cellules en interphase non divisées.", "Les chromosomes sont alors condensés et bien visibles."],
  ["L'échographie est un examen non invasif.", "L'échographie nécessite un prélèvement de placenta.", "L'échographie utilise des ultrasons, sans prélèvement."],
  ["La choriocentèse prélève des cellules du futur placenta.", "La choriocentèse prélève de la moelle osseuse de la mère.", "On prélève les villosités choriales, plus tôt que le liquide amniotique."],
  ["Le caryotype d'un garçon normal comporte un chromosome X et un chromosome Y.", "Le caryotype d'un garçon normal comporte deux chromosomes Y.", "La formule est 46, XY."],
  ["Le caryotype ne permet pas de détecter une mutation ponctuelle.", "Le caryotype permet de lire la séquence des nucléotides.", "Une mutation ponctuelle se détecte par l'analyse de l'ADN."]]);
G("humaine-calcul", "humaine", r => { const t = r.i(0, 3), k = r.p([40, 50, 60, 80, 100, 200]); 
  if (t < 2) { const n = r.p([2, 3, 4]), p = t ? [3 ** n, 4 ** n] : [1, 4 ** n]; return Q(`Deux parents sains hétérozygotes pour une maladie autosomale récessive ont ${n} enfants. La probabilité que les ${n} soient ${t ? "sains" : "atteints"} est :`, [fr(...p), distincts(fr(...p), [fr(1, 4), fr(3, 4), fr(1, 2 ** n), fr(1, 2 * 4 ** n), fr(1, 2), fr(3, 4 ** n)])], `Chaque enfant est ${t ? "sain avec la probabilité 3/4" : "atteint avec la probabilité 1/4"} et les naissances sont indépendantes : on élève à la puissance ${n}.`) }
  return Q(`Dans une population, une personne saine sur ${k} est hétérozygote pour une maladie autosomale récessive. ${t === 2 ? "Une femme hétérozygote" : "Une femme saine prise au hasard"} épouse un homme sain pris au hasard dans cette population. Le risque que leur enfant soit atteint est :`, t === 2 ? [fr(1, 4 * k), [fr(1, 2 * k), fr(1, k), fr(1, 4), fr(1, 4 * k * k)]] : [fr(1, 4 * k * k), [fr(1, 4 * k), fr(1, k * k), fr(1, 2 * k), fr(1, 2 * k * k)]], `${t === 2 ? "1" : `1/${k}`} (mère) × 1/${k} (père) × 1/4 (deux allèles mutés) = 1/${t === 2 ? 4 * k : 4 * k * k}.`) });

P("populations-p", "populations", "populations-facteurs", "À propos de la génétique des populations", [
  ["La somme des fréquences des allèles d'un gène est égale à 1.", "La somme des fréquences des allèles d'un gène est égale à 2.", "Pour deux allèles, p + q = 1."],
  ["À l'équilibre de Hardy-Weinberg, les fréquences alléliques restent constantes.", "À l'équilibre de Hardy-Weinberg, l'allèle récessif disparaît.", "Sans force évolutive, p et q ne changent pas d'une génération à l'autre."],
  ["La mutation est la source de nouveaux allèles.", "La mutation ne modifie jamais l'ADN.", "Seule la mutation crée des allèles nouveaux ; les autres facteurs modifient leurs fréquences."],
  ["La migration peut rapprocher les fréquences alléliques de deux populations.", "La migration n'a aucun effet sur les fréquences alléliques.", "Les échanges d'individus mélangent les pools génétiques."],
  ["L'effet fondateur est un cas de dérive génétique.", "L'effet fondateur concerne uniquement les très grandes populations.", "Quelques individus fondent une population avec un échantillon réduit d'allèles."],
  ["Le pool génétique est l'ensemble des allèles d'une population.", "Le pool génétique est l'ensemble des allèles d'un seul individu.", "On raisonne sur tous les individus, pas sur un seul."],
  ["La fréquence des homozygotes récessifs à l'équilibre est q².", "La fréquence des homozygotes récessifs à l'équilibre est 2pq.", "2pq est la fréquence des hétérozygotes."]]);
G("populations-compte", "populations", r => { const a = r.i(2, 30) * 10, h = r.i(2, 30) * 10, b = r.i(2, 30) * 10, N = a + h + b, p = (2 * a + h) / (2 * N), f = x => nb(Math.round(x * 1000) / 1000); return Q(`Un échantillon compte ${a} individus AA, ${h} Aa et ${b} aa. La fréquence de l'allèle A est :`, V(p, [1 - p, a / N, (a + h) / N, h / N, p / 2], "", f), `p = (2 × ${a} + ${h})/(2 × ${N}) = ${f(p)}.`) });
G("populations-x", "populations", r => { const k = r.p([10, 20, 25, 50, 100, 200, 500, 1000]), t = r.p([0, 1]); return Q(`Une maladie récessive liée à X touche un garçon sur ${k}. À l'équilibre, la fréquence des femmes ${t ? "atteintes" : "conductrices"} est environ :`, t ? V(1 / (k * k), [1 / k, 2 / k, 1 / (2 * k), .5 / (k * k)]) : V(2 * (1 / k) * (1 - 1 / k), [1 / k, 1 / (k * k), 1 - 1 / k, 1 / (4 * k)]), `Chez les garçons, la fréquence des malades est q = 1/${k}. Chez les femmes : ${t ? `q² = 1/${k * k}` : `2pq = ${nb(2 * (1 / k) * (1 - 1 / k))}`}.`) });
G("populations-geno", "populations", r => { const p = r.i(2, 18) / 20, q = 1 - p, t = r.i(0, 2), v = [p * p, 2 * p * q, q * q], n = ["AA", "Aa", "aa"]; return Q(`Dans une population en équilibre de Hardy-Weinberg, la fréquence de l'allèle A est p = ${nb(p)}. La fréquence du génotype ${n[t]} est :`, V(v[t], [...v, p * q, p, q, 1 - v[t]]), `q = 1 − p = ${nb(q)}. Fréquence de ${n[t]} = ${["p²", "2pq", "q²"][t]} = ${nb(v[t])}.`) }, 1);

/* ================= CHIMIE ================= */
const SUBST = [["eau", 18], ["dioxyde de carbone", 44], ["glucose", 180], ["hydroxyde de sodium", 40], ["chlorure de sodium", 58.5], ["éthanol", 46], ["acide éthanoïque", 60], ["cuivre", 63.5], ["carbonate de calcium", 100]];
G("bases-masse", "bases", r => { const [s, M] = r.p(SUBST), n = r.p([.1, .2, .5, .25, .05, 2]), t = r.p([0, 1]); return t
  ? Q(`La quantité de matière contenue dans ${nb(n * M)} g de ${s} (M = ${nb(M)} g/mol) est :`, V(n, [n * 10, n / 10, M / (n * M) * n * n * 100, n * M / 10], "mol"), `n = m/M = ${nb(n * M)}/${nb(M)} = ${nb(n)} mol.`)
  : Q(`La masse de ${nb(n)} mol de ${s} (M = ${nb(M)} g/mol) est :`, V(n * M, [M / n, n * M * 10, n * M / 10, M], "g"), `m = n·M = ${nb(n)} × ${nb(M)} = ${nb(n * M)} g.`) }, 1);
G("bases-gaz", "bases", r => { const n = r.p([.1, .2, .25, .5, .05, 1.5]), t = r.p([0, 1]), v = 24 * n; return t
  ? Q(`Dans des conditions où le volume molaire vaut 24 L/mol, ${nb(n)} mol de gaz occupe :`, V(v, [24 / n, v * 10, v / 10, 22.4 * n], "L"), `V = n·Vm = ${nb(n)} × 24 = ${nb(v)} L.`)
  : Q(`Un gaz occupe ${nb(v)} L dans des conditions où Vm = 24 L/mol. Sa quantité de matière est :`, V(n, [v * 24, 24 / v, n * 10, v / 22.4], "mol"), `n = V/Vm = ${nb(v)}/24 = ${nb(n)} mol.`) }, 1);
G("bases-dilution", "bases", r => { const k = r.p([2, 4, 5, 10, 20, 50, 100]), V1 = r.p([5, 10, 20]), C = r.p([.1, .2, .5, 1]); return Q(`On prélève ${V1} mL d'une solution à ${nb(C)} mol/L et on complète avec de l'eau jusqu'à ${nb(V1 * k)} mL. La nouvelle concentration est :`, V(C / k, [C * k, C / (k + 1), C / (2 * k), C], "mol/L"), `La quantité de soluté est conservée : C′ = C·V/V′ = ${nb(C)} × ${V1}/${nb(V1 * k)} = ${nb(C / k)} mol/L. Facteur de dilution : ${k}.`) }, 1);
G("bases-conc", "bases", r => { const [s, M] = r.p(SUBST.slice(2, 7)), v = r.p([.1, .2, .25, .5]), C = r.p([.1, .2, .4, .5]), m = C * v * M; return Q(`On dissout ${nb(m)} g de ${s} (M = ${nb(M)} g/mol) pour obtenir ${nb(v * 1000)} mL de solution. La concentration molaire est :`, V(C, [C * v, m / v, C / v, C / 10], "mol/L"), `n = ${nb(m)}/${nb(M)} = ${nb(C * v)} mol, puis C = n/V = ${nb(C * v)}/${nb(v)} = ${nb(C)} mol/L.`) }, 1);

G("equilibre-qr", "equilibre", r => { const K = r.p([.5, 1, 2, 4, 10, 25]), [a, b, c, d] = [1, 2, 3, 4].map(() => r.i(1, 5)), q = c * d / (a * b); const s = Math.abs(q - K) < 1e-9 ? 0 : q < K ? 1 : 2, T = ["le système est à l'équilibre", "le système évolue dans le sens direct", "le système évolue dans le sens inverse"]; return [`Pour la réaction A + B ⇌ C + D en solution (K = ${nb(K)}), on mélange [A] = ${a}, [B] = ${b}, [C] = ${c} et [D] = ${d} mmol/L. Alors Qr vaut :`, [`${fr(c * d, a * b)} et ${T[s]}`, `${fr(c * d, a * b)} et ${T[(s + 1) % 3]}`, `${fr(c * d, a * b)} et ${T[(s + 2) % 3]}`, ...(c * d === a * b ? [`${fr(2 * c * d, a * b)} et ${T[1]}`, `${fr(2 * c * d, a * b)} et ${T[2]}`] : [`${fr(a * b, c * d)} et ${T[1]}`, `${fr(a * b, c * d)} et ${T[2]}`])], `Qr = [C][D]/([A][B]) = ${fr(c * d, a * b)}. On compare à K = ${nb(K)} : si Qr < K, sens direct ; si Qr > K, sens inverse.`] });

/* ================= PHYSIQUE ================= */
G("autres-b", "autres", r => { const n = r.p([500, 1000, 2000, 2500, 4000]), I = r.p([.5, 1, 2, 3, 5]), B = 4 * Math.PI * 1e-7 * n * I * 1000, f = x => nb(+x.toPrecision(3)) + " mT"; return Q(`Un long solénoïde comporte ${n} spires par mètre et est parcouru par un courant de ${nb(I)} A (µ₀ = 4π×10${sup(-7)} SI). Le champ magnétique en son centre vaut environ :`, [f(B), [B * 10, B / 10, B / 2, B * 2].map(f)], `B = µ₀·n·I = 4π×10${sup(-7)} × ${n} × ${nb(I)} = ${f(B)}.`) });
G("autres-z", "autres", r => { const [a, b, c] = r.p([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), k = r.p([1, 2, 5, 10]), x = r.i(1, 9) * k; return Q(`Un circuit RLC série en régime sinusoïdal a R = ${a * k} Ω, Lω = ${b * k + x} Ω et 1/(Cω) = ${x} Ω. Son impédance vaut :`, V(c * k, [(a + b) * k, (a + b) * k + 2 * x, b * k, a * k], "Ω"), `Z = √(R² + (Lω − 1/Cω)²) = √(${a * k}² + ${b * k}²) = ${c * k} Ω.`) }, 1);
G("autres-eff", "autres", r => { const t = r.p([0, 1]), m = r.p([10, 12, 20, 24, 100, 220, 5, 2, 50]), g = r.p([["tension", "V"], ["intensité", "A"]]), w = Math.SQRT2, y = t ? m * w : m / w; return Q(`Une ${g[0]} sinusoïdale a une valeur ${t ? "efficace" : "maximale"} de ${m} ${g[1]}. Sa valeur ${t ? "maximale" : "efficace"} est environ :`, [nb(+y.toPrecision(3)) + " " + g[1], [t ? m / w : m * w, m / 2, m * 2, m].map(x => nb(+x.toPrecision(3)) + " " + g[1])], `Valeur maximale = √2 × valeur efficace, avec √2 ≈ 1,414.`) });
G("autres-res", "autres", r => { const a = r.p([10, 20, 30, 40, 60, 100]), b = r.p([10, 20, 30, 60, 120, 150]), t = r.p([0, 1]), p = a * b / (a + b), s = a + b; return Q(`Deux conducteurs ohmiques de ${a} Ω et ${b} Ω sont montés en ${t ? "parallèle" : "série"}. La résistance équivalente est :`, V(t ? p : s, [t ? s : p, a * b, Math.abs(a - b), s / 2], "Ω"), t ? `1/R = 1/${a} + 1/${b}, donc R = ${a} × ${b}/${s} = ${nb(p)} Ω.` : `En série, les résistances s'ajoutent : ${a} + ${b} = ${s} Ω.`) }, 1);
G("autres-rot", "autres", r => { const t = r.p([0, 1]), N = r.p([30, 60, 120, 300, 600, 1200, 3000]), R = r.p([.1, .2, .5, 1]), k = N / 30; return t
  ? Q(`Un disque tourne à ${N} tours par minute. Sa vitesse angulaire est :`, V(k, [k / 2, N, 2 * N, k * 2], "", x => nb(x) + "π rad/s"), `ω = 2πN/60 = 2π × ${N}/60 = ${nb(k)}π rad/s.`)
  : Q(`Un point situé à ${nb(R)} m de l'axe d'un disque tournant à ${N} tours par minute a pour vitesse :`, V(k * R, [k, k * R / 2, N * R, k * R * 2], "", x => nb(x) + "π m/s"), `ω = 2π × ${N}/60 = ${nb(k)}π rad/s et v = Rω = ${nb(k * R)}π m/s.`) }, 1);

G("chute-portee", "chute", r => { const v = r.p([10, 20, 30, 40, 50, 60]), t = r.p([0, 1, 2]), h = v * v / 20; return t === 0
  ? Q(`Un projectile est lancé du sol avec v₀ = ${v} m/s sous un angle de 45° (g = 10 m/s², frottements négligés). Sa portée horizontale est :`, V(v * v / 10, [h, v * v, v / 10, v * v / 40], "m"), `Portée = v₀²·sin(2α)/g = ${v * v} × 1/10 = ${nb(v * v / 10)} m.`) : t === 1
  ? Q(`Une balle est lancée verticalement vers le haut à ${v} m/s (g = 10 m/s²). Sa hauteur maximale au-dessus du point de lancement est :`, V(h, [2 * h, v / 10, h / 2, v * v], "m"), `Au sommet v = 0 : h = v₀²/(2g) = ${v * v}/20 = ${nb(h)} m.`)
  : Q(`Un projectile est lancé du sol avec v₀ = ${v} m/s sous un angle de 30° (g = 10 m/s²). Il retombe au sol après :`, V(v / 10, [v / 20, v / 5, v, 10 / v], "s"), `Durée du vol = 2v₀·sin α/g = 2 × ${v} × 0,5/10 = ${nb(v / 10)} s.`) }, 1);
G("chute-temps", "chute", r => { const t = r.p([.5, 1, 1.5, 2, 2.5, 3, 4, 5]), k = r.p([0, 1]), h = 5 * t * t; return k
  ? Q(`Un objet est lâché sans vitesse initiale d'une hauteur de ${nb(h)} m (g = 10 m/s²). La durée de sa chute libre est :`, V(t, [2 * t, t / 2, h / 10, t * t], "s"), `h = ½gt², donc t = √(2h/g) = √${nb(2 * h / 10)} = ${nb(t)} s.`)
  : Q(`Un objet lâché sans vitesse initiale tombe en chute libre pendant ${nb(t)} s (g = 10 m/s²). La distance parcourue est :`, V(h, [2 * h, 10 * t, h / 2, 5 * t], "m"), `h = ½gt² = 5 × ${nb(t * t)} = ${nb(h)} m.`) }, 1);
G("rlc-energie", "rlc", r => { const C = r.p([1, 2, 5, 10, 20, 50, 100]), U = r.p([2, 4, 6, 10, 12, 20]), E = C * U * U / 2; return Q(`Dans un circuit LC idéal, un condensateur de ${C} µF est chargé initialement sous ${U} V. L'énergie totale du circuit est :`, V(E, [2 * E, C * U, E / 2, C * U / 2], "µJ"), `E = ½CU² = 0,5 × ${C} × ${U * U} = ${nb(E)} µJ ; elle se conserve sans résistance.`) }, 1);
G("rlc-propre", "rlc", r => { const a = r.p([1, 2, 3, 4, 5, 6, 8, 10]), L = r.p([.1, .01, 1]), C = a * a * 1e-6 / L * .01; return Q(`Un circuit LC idéal a une inductance L = ${nb(L)} H et une capacité C = ${nb(C)} F. Sa période propre est :`, V(.2 * a, [.1 * a, .2 * a * a, 2 * a, .4 * a], "", x => nb(x) + "π ms"), `T₀ = 2π√(LC) avec √(LC) = ${nb(.1 * a)} ms, donc T₀ = ${nb(.2 * a)}π ms.`) }, 1);
G("piles-quantite", "piles", r => { const I = r.p([.1, .2, .5, 1, 2]), h = r.p([1, 2, 5, 10]), q = I * h * 3600, t = r.p([0, 1]); return t
  ? Q(`Une pile débite un courant constant de ${nb(I)} A pendant ${h} h. La quantité d'électricité fournie est :`, V(q, [I * h, I * h * 60, q / 2, q * 2], "C"), `Q = I·Δt = ${nb(I)} × ${h * 3600} = ${nb(q)} C.`)
  : Q(`Une pile débite un courant constant de ${nb(I)} A pendant ${h} h (F = 96 500 C/mol). La quantité d'électrons échangée est environ :`, V(q / 96500, [q / 96500 / 60, 2 * q / 96500, q / 96500 / 2, q / 96500 * 10], "mol"), `n(e⁻) = I·Δt/F = ${nb(q)}/96 500 = ${nb(q / 96500)} mol.`) }, 1);
G("piles-electrode", "piles", r => { const [m, M, z] = r.p([["cuivre", 63.5, 2], ["argent", 108, 1], ["zinc", 65.4, 2]]), n = r.p([.01, .02, .04, .1, .2]), x = n / z * M; return Q(`Il circule ${nb(n)} mol d'électrons dans une pile dont une électrode fait intervenir le couple ${m} (ion de charge ${z}+, M = ${nb(M)} g/mol). La variation de masse de ${m} est en valeur absolue :`, V(x, [n * M * (z === 1 ? 2 : 1), x / 2, x * 10, n * M * 4], "g"), `${z} électron${z > 1 ? "s" : ""} par atome : n(${m}) = ${nb(n / z)} mol, donc |Δm| = ${nb(n / z)} × ${nb(M)} = ${nb(x)} g.`) }, 1);
G("mendel-effectif", "mendel", r => { const N = r.p([80, 160, 240, 320, 400, 480, 800, 1600]), t = r.i(0, 2); return t === 0
  ? Q(`On croise deux hétérozygotes pour un gène à dominance complète. Sur ${N} descendants, le nombre attendu d'individus de phénotype récessif est :`, V(N / 4, [N / 2, 3 * N / 4, N / 16, N / 8]), `Aa × Aa donne 1/4 de aa : ${N}/4 = ${N / 4}.`) : t === 1
  ? Q(`On croise deux doubles hétérozygotes pour deux gènes indépendants à dominance complète. Sur ${N} descendants, le nombre attendu d'individus doublement récessifs est :`, V(N / 16, [3 * N / 16, 9 * N / 16, N / 4, N / 8]), `Proportions 9, 3, 3, 1 : ${N}/16 = ${N / 16}.`)
  : Q(`On réalise un test-cross sur un double hétérozygote dont les deux gènes sont indépendants. Sur ${N} descendants, l'effectif attendu de chaque phénotype est :`, V(N / 4, [N / 2, N / 16, 9 * N / 16, 3 * N / 4]), `Quatre phénotypes équiprobables : ${N}/4 = ${N / 4}.`) }, 1);
G("energie-gaz", "energie", r => { const n = r.i(1, 12), t = r.i(0, 2); return Q([`La respiration complète de ${n} mol de glucose consomme :`, `La fermentation alcoolique de ${n} mol de glucose dégage :`, `La glycolyse de ${n} mol de glucose produit :`][t], V([6 * n, 2 * n, 2 * n][t], [3 * n, 12 * n, n, t ? 6 * n : 2 * n], ["mol de O₂", "mol de CO₂", "mol de pyruvate"][t]), [`C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O : 6 × ${n} = ${6 * n} mol.`, `C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ : 2 × ${n} = ${2 * n} mol.`, `Un glucose (6 C) donne deux pyruvates (3 C) : 2 × ${n} = ${2 * n} mol.`][t]) }, 1);
G("oscill-meca", "oscill", r => { const k = r.p([10, 20, 40, 50, 100, 200]), x = r.p([2, 4, 5, 10]), E = k * x * x / 20; return Q(`Un pendule élastique horizontal sans frottement a une raideur de ${k} N/m et une amplitude de ${x} cm. Son énergie mécanique est :`, V(E, [2 * E, k * x / 2, E / 2, E * 10], "mJ"), `E = ½k·x${sub("m")}² = 0,5 × ${k} × (${nb(x / 100)})² = ${nb(E / 1000)} J = ${nb(E)} mJ.`) }, 1);
G("oscill-pulsation", "oscill", r => { const w = r.p([2, 4, 5, 10, 20]), m = r.p([.1, .2, .25, .5, 1]), X = r.p([2, 4, 5, 10]), t = r.p([0, 1]), k = m * w * w; return t
  ? Q(`Un solide de ${nb(m)} kg accroché à un ressort de raideur ${nb(k)} N/m oscille sans frottement avec une amplitude de ${X} cm. Sa vitesse maximale est :`, V(w * X / 100, [w * X, X / 100 / w, w * X / 200, w * w * X / 100], "m/s"), `ω₀ = √(k/m) = ${w} rad/s et v${sub("max")} = ω₀·x${sub("m")} = ${w} × ${nb(X / 100)} = ${nb(w * X / 100)} m/s.`)
  : Q(`Un solide de ${nb(m)} kg est accroché à un ressort de raideur ${nb(k)} N/m. La pulsation propre de l'oscillateur est :`, V(w, [w * w, 1 / w, 2 * w, k * m], "rad/s"), `ω₀ = √(k/m) = √${nb(w * w)} = ${w} rad/s.`) }, 1);

/* ================= MATHÉMATIQUES ================= */
const F = n => n < 2 ? 1 : n * F(n - 1), C = (n, k) => F(n) / F(k) / F(n - k), A = (n, k) => F(n) / F(n - k);
G("logique-comb", "logique", r => { const n = r.i(5, 12), k = r.i(2, 4), x = r.p([["élèves", "un groupe de délégués sans rôle particulier"], ["livres", "un lot à emporter"], ["questions", "un choix à traiter, sans ordre"], ["cartes", "une main"]]); return Q(`Parmi ${n} ${x[0]}, on en choisit ${k} pour former ${x[1]}. Le nombre de choix possibles est :`, V(C(n, k), [A(n, k), n ** k, n * k, C(n, k - 1)]), `L'ordre ne compte pas et il n'y a pas de répétition : C(${n} ; ${k}) = ${A(n, k)}/${F(k)} = ${C(n, k)}.`) }, 1);
G("logique-arr", "logique", r => { const n = r.i(5, 12), k = r.i(2, 3), x = r.p([["coureurs", "le podium ordonné des premiers"], ["candidats", "des postes tous différents"]]); return Q(`${n} ${x[0]} sont en compétition pour ${x[1]} (${k} places). Le nombre de résultats possibles, sans ex æquo ni cumul, est :`, V(A(n, k), [C(n, k), n ** k, n * k, k ** n]), `L'ordre compte, sans répétition : ${Array.from({ length: k }, (_, i) => n - i).join(" × ")} = ${A(n, k)}.`) }, 1);
G("logique-code", "logique", r => { const n = r.i(3, 10), k = r.i(2, 4); return Q(`Un code comporte ${k} symboles choisis parmi ${n}, avec répétitions possibles. Le nombre de codes est :`, V(n ** k, [A(Math.max(n, k), k), n * k, k ** n, C(Math.max(n, k), k)]), `Chaque position offre ${n} choix : ${n}${sup(k)} = ${n ** k}.`) }, 1);
G("logique-mot", "logique", r => { const [m, d, t] = r.p([["MAROC", 1, 5], ["TANGER", 1, 6], ["RABAT", 2, 5], ["CASA", 2, 4], ["FES", 1, 3], ["AGADIR", 2, 6], ["OUJDA", 1, 5], ["ANNALE", 4, 6], ["SUITE", 1, 5], ["ELEVE", 6, 5]]), v = F(t) / d; return Q(`Le nombre d'anagrammes du mot ${m} est :`, V(v, [d === 1 ? v / 2 : F(t), t ** 2, F(t - 1), 2 ** t]), d === 1 ? `Les ${t} lettres sont distinctes : ${t}! = ${v}.` : `${t}! = ${F(t)} ordres, à diviser par ${d} à cause des lettres répétées : ${v}.`) }, 1);
G("logique-main", "logique", r => { const n = r.i(4, 25), t = r.p([0, 1]); return t
  ? Q(`${n} personnes se serrent toutes la main une fois. Le nombre de poignées de main est :`, V(n * (n - 1) / 2, [n * (n - 1), n * n, n * (n + 1) / 2, 2 * n]), `Chaque paire compte une fois : ${n} × ${n - 1}/2 = ${n * (n - 1) / 2}.`)
  : Q(`Un ensemble a ${Math.min(n, 12)} éléments. Le nombre de ses parties est :`, V(2 ** Math.min(n, 12), [Math.min(n, 12) ** 2, 2 * Math.min(n, 12), 2 ** Math.min(n, 12) - 1, 2 ** (Math.min(n, 12) - 1)]), `Chaque élément est pris ou non : 2${sup(Math.min(n, 12))} = ${2 ** Math.min(n, 12)}.`) }, 1);
S("logique-neg", "logique", [
  ["La négation de « ∀x ∈ ℝ, f(x) > 0 » est :", ["∃x ∈ ℝ, f(x) ≤ 0", "∀x ∈ ℝ, f(x) ≤ 0", "∃x ∈ ℝ, f(x) < 0", "∀x ∈ ℝ, f(x) < 0", "∃x ∈ ℝ, f(x) > 0"], "∀ devient ∃, et la négation de > est ≤."],
  ["La contraposée de « P ⇒ Q » est :", ["(non Q) ⇒ (non P)", "(non P) ⇒ (non Q)", "Q ⇒ P", "P et (non Q)", "(non P) ou (non Q)"], "L'implication et sa contraposée ont la même valeur de vérité."],
  ["L'implication « P ⇒ Q » est équivalente à :", ["(non P) ou Q", "P et (non Q)", "(non P) ⇒ (non Q)", "P ou (non Q)", "Q ⇒ P"], "P ⇒ Q n'est fausse que si P est vraie et Q fausse : elle équivaut donc à (non P) ou Q."],
  ["La négation de « P et Q » est :", ["(non P) ou (non Q)", "(non P) et (non Q)", "P ou Q", "P et (non Q)", "P ⇒ Q"], "Loi de De Morgan : « et » devient « ou »."],
  ["La réciproque de « P ⇒ Q » est :", ["Q ⇒ P", "(non Q) ⇒ (non P)", "(non P) ⇒ (non Q)", "P et Q", "P ⇔ Q"], "La réciproque échange l'hypothèse et la conclusion ; elle peut être fausse même si P ⇒ Q est vraie."]]);
}
