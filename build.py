#!/usr/bin/env python3
"""Assemble le site en un seul fichier HTML autonome, qui fonctionne sans internet.

Usage : python3 build.py
Produit :
  dist/glossaire-statistique.html   le fichier à donner aux étudiants
  dist/apercu.html                  la même page, au format de l'aperçu en ligne

Avant d'écrire quoi que ce soit, vérifie les activités des notions et des pages. Chaque data-widget doit
nommer une activité de src/widgets, et chaque data-config doit être lisible. Sinon, la construction s'arrête
et indique le fichier et la ligne à corriger.
"""
import json
import pathlib
import re
import sys
import unicodedata
from html.parser import HTMLParser

RACINE = pathlib.Path(__file__).resolve().parent


def lire(chemin):
    return (RACINE / chemin).read_text(encoding="utf-8")


def typo(texte):
    # Espaces insécables de la typographie française : pas de retour à la ligne avant « : ; ? ! »
    # ni juste après « ou juste avant ».
    for avant, apres in (("« ", "«\u00a0"), (" »", "\u00a0»"), (" :", "\u00a0:"), (" ;", "\u00a0;"), (" ?", "\u00a0?"), (" !", "\u00a0!")):
        texte = texte.replace(avant, apres)
    return texte


class Activites(HTMLParser):
    """Relève les blocs data-widget d'un fichier de contenu, avec la ligne de leurs réglages.
    Les attributs sont découpés comme dans le navigateur, où une apostrophe droite coupe un data-config='…'."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocs = []

    def handle_starttag(self, balise, attributs):
        attributs = dict(attributs)
        if "data-widget" not in attributs and "data-config" not in attributs:
            return
        brut = self.get_starttag_text()
        ligne = self.getpos()[0]
        if "data-config" in brut:
            ligne += brut[: brut.index("data-config")].count("\n")
        self.blocs.append((ligne, attributs.get("data-widget"), attributs.get("data-config"), brut))

    handle_startendtag = handle_starttag


def activites_connues():
    # Une activité existe si src/widgets/<nom>.js existe, ou si un fichier de src/widgets la définit
    # (W.nom = … ou W['nom'] = …), comme « memoire », écrite dans contact.js.
    noms = set()
    for fichier in (RACINE / "src" / "widgets").glob("*.js"):
        texte = fichier.read_text(encoding="utf-8")
        noms.add(fichier.stem)
        noms.update(re.findall(r"\bW\.([A-Za-z_$][\w$]*)\s*=[^=]", texte))
        noms.update(re.findall(r"\bW\[['\"]([^'\"]+)['\"]\]\s*=[^=]", texte))
    return noms


def verifier_activites(fichier, texte, connues):
    """Erreurs des activités d'un fichier de contenu. texte est le contenu tel qu'il sera livré (après typo)."""
    lecteur = Activites()
    lecteur.feed(texte)
    lecteur.close()
    nom_fichier = fichier.relative_to(RACINE).as_posix()
    erreurs = []
    for ligne, nom, reglages, brut in lecteur.blocs:
        lieu = f"{nom_fichier}, ligne {ligne}."
        if nom is None:
            erreurs.append(f"{lieu} Ce bloc a des réglages data-config mais pas de data-widget, l'activité ne s'affichera pas.")
        elif nom not in connues:
            erreurs.append(f"{lieu} L'activité « {nom} » n'existe pas. Il n'y a ni fichier src/widgets/{nom}.js, "
                           f"ni activité de ce nom dans src/widgets. Vérifiez le nom écrit après data-widget=.")
        if not reglages:
            continue
        try:
            json.loads(reglages)
        except json.JSONDecodeError as err:
            suite = brut[brut.index("data-config"):]
            if suite.startswith("data-config='") and suite.count("'") > 2:
                conseil = ("Une apostrophe droite ' coupe sans doute un texte. Dans un data-config, "
                           "écrivez l'apostrophe avec le signe ’ (par exemple « L’étendue »).")
            else:
                conseil = ("Vérifiez les guillemets droits \" autour de chaque texte, "
                           "les virgules entre les réglages et les accolades.")
            erreurs.append(f"{lieu} Les réglages (data-config) de l'activité « {nom} » sont illisibles. {conseil} "
                           f"(Python signale « {err.msg} », colonne {err.colno} des réglages.)")
    return erreurs


class Renvois(HTMLParser):
    """Recopie un fichier de contenu en posant un lien « renvoi » sur la première apparition, dans chaque notion,
    d'un terme défini ailleurs (contenu/index.json). Les titres, liens, gras, activités (data-widget),
    tableaux d'en-tête et éléments marqués data-sans-renvoi ne sont jamais touchés."""

    SAUTE = {"a", "h1", "h2", "h3", "h4", "h5", "h6", "button", "script", "style", "svg", "strong", "summary", "caption", "th"}
    VIDES = {"br", "img", "input", "hr", "meta", "link", "source", "wbr"}

    def __init__(self, entrees):
        super().__init__(convert_charrefs=False)
        self.entrees = entrees
        self.sortie, self.pile, self.vus = [], [], set()

    def handle_starttag(self, balise, attributs):
        self.sortie.append(self.get_starttag_text())
        if balise not in self.VIDES:
            a = dict(attributs)
            self.pile.append((balise, balise in self.SAUTE or "data-widget" in a or "data-config" in a or "data-sans-renvoi" in a))

    def handle_startendtag(self, balise, attributs):
        self.sortie.append(self.get_starttag_text())

    def handle_endtag(self, balise):
        self.sortie.append(f"</{balise}>")
        for i in range(len(self.pile) - 1, -1, -1):
            if self.pile[i][0] == balise:
                del self.pile[i:]
                break

    def handle_entityref(self, nom):
        self.sortie.append(f"&{nom};")

    def handle_charref(self, nom):
        self.sortie.append(f"&#{nom};")

    def handle_comment(self, texte):
        self.sortie.append(f"<!--{texte}-->")

    def handle_decl(self, texte):
        self.sortie.append(f"<!{texte}>")

    def handle_data(self, texte):
        if not any(saute for _, saute in self.pile):
            texte = self.lier(texte)
        self.sortie.append(texte)

    def lier(self, texte):
        trouves = []
        for e in self.entrees:
            if e["terme"] in self.vus:
                continue
            # Une forme sans minuscule (VD, ET) respecte la casse ; les autres l'ignorent (« Médiane », « médiane »).
            for formes, drapeau in (([f for f in e["formes"] if f != f.upper()], re.I), ([f for f in e["formes"] if f == f.upper()], 0)):
                if formes:
                    motif = r"(?<![\w'’-])(" + "|".join(re.escape(f) for f in sorted(formes, key=len, reverse=True)) + r")(?![\w-])"
                    m = re.search(motif, texte, drapeau)
                    if m:
                        trouves.append((m.start(), m.end(), e))
        trouves.sort(key=lambda x: (x[0], -(x[1] - x[0])))
        sortie, fin = [], 0
        for debut, bout, e in trouves:
            if debut < fin or e["terme"] in self.vus:
                continue
            self.vus.add(e["terme"])
            sortie.append(texte[fin:debut] + f'<a class="renvoi" href="#{e["notion"]}" title="Voir : {e["titre_notion"]}">{texte[debut:bout]}</a>')
            fin = bout
        return "".join(sortie) + texte[fin:]


def poser_renvois(texte, notion, index):
    lecteur = Renvois([e for e in index if e["notion"] != notion and e.get("auto", True)])
    lecteur.feed(texte)
    lecteur.close()
    return "".join(lecteur.sortie)


def page_index(index):
    """Page « Index des termes », de A à Z : définition, équivalent anglais, lien vers la notion."""
    cle = lambda e: unicodedata.normalize("NFD", e["terme"]).encode("ascii", "ignore").decode().lower()
    html, lettre = ['<!-- Page générée par build.py à partir de contenu/index.json. Ne pas modifier ici. -->', "<section>"], ""
    for e in sorted(index, key=cle):
        if cle(e)[0].upper() != lettre:
            lettre = cle(e)[0].upper()
            html.append(f'<h3 class="index-lettre">{lettre}</h3>')
        html.append(f'<div class="index-terme"><p><strong>{e["terme"]}</strong> <span class="index-en">en anglais : {e["en"]}</span></p>'
                    f'<p>{e["def"]} <a href="#{e["notion"]}">{e["titre_notion"]}</a></p></div>')
    html.append("</section>")
    return "\n".join(html)


def en_js(objet):
    # « </ » est échappé pour ne jamais fermer la balise <script> par accident.
    return json.dumps(objet, ensure_ascii=False).replace("</", "<\\/")


def main():
    sommaire = json.loads(lire("contenu/sommaire.json"))
    connues = activites_connues()
    erreurs = []
    contenus = {}
    titres = {n["id"]: n["titre"] for c in sommaire["chapitres"] for n in c["notions"]}
    index = json.loads(lire("contenu/index.json"))
    for e in index:
        if e["notion"] not in titres:
            erreurs.append(f"contenu/index.json, terme « {e['terme']} » : la notion « {e['notion']} » n'existe pas.")
        e["titre_notion"] = titres.get(e["notion"], "")
    for chapitre in sommaire["chapitres"]:
        for notion in chapitre["notions"]:
            fichier = RACINE / "contenu" / (notion["id"] + ".html")
            if fichier.exists():
                contenus[notion["id"]] = poser_renvois(typo(fichier.read_text(encoding="utf-8")), notion["id"], index)
                erreurs += verifier_activites(fichier, contenus[notion["id"]], connues)

    # Questions d'entraînement : contenu/quiz/<notion>.html, lues seulement pour les notions disponibles.
    quiz = {}
    for identifiant in contenus:
        fichier = RACINE / "contenu" / "quiz" / (identifiant + ".html")
        if fichier.exists():
            quiz[identifiant] = typo(fichier.read_text(encoding="utf-8"))

    # Pages d'information (à propos, mentions légales, contact) : contenu/pages/<id>.html.
    pages = {}
    for page in sommaire.get("pages", []):
        fichier = RACINE / "contenu" / "pages" / (page["id"] + ".html")
        if fichier.exists():
            pages[page["id"]] = typo(fichier.read_text(encoding="utf-8"))
            erreurs += verifier_activites(fichier, pages[page["id"]], connues)

    # L'index des termes est une page de plus, fabriquée à partir de contenu/index.json.
    pages["index"] = typo(page_index(index))
    for p in sommaire.get("pages", []):
        if p["id"] == "index":
            p["motsCles"] = [m for e in index for m in (e["terme"], e["en"])]
    # La recherche trouve aussi une notion par les termes de l'index qui y renvoient (« R² » → Mesurer l'erreur).
    for chapitre in sommaire["chapitres"]:
        for notion in chapitre["notions"]:
            cles = notion.get("motsCles", [])
            notion["motsCles"] = cles + [m for e in index if e["notion"] == notion["id"] for m in (e["terme"], e["en"]) if m not in cles]

    if erreurs:
        print("La construction s'arrête et dist/ n'a pas été modifié. Corrigez ces points, puis relancez python3 build.py.", file=sys.stderr)
        for erreur in erreurs:
            print("- " + erreur, file=sys.stderr)
        sys.exit(1)

    css = lire("src/style.css")
    widgets = sorted((RACINE / "src" / "widgets").glob("*.js"))
    js = typo("\n".join(p.read_text(encoding="utf-8") for p in widgets) + "\n" + lire("src/app.js"))
    donnees = f"window.SOMMAIRE = {en_js(sommaire)};\nwindow.CONTENUS = {en_js(contenus)};\nwindow.QUIZ = {en_js(quiz)};\nwindow.PAGES = {en_js(pages)};"
    titre = sommaire.get("titreOnglet", sommaire["titre"])

    corps = f'<div id="app"></div>\n<script>\n{donnees}\n</script>\n<script>\n{js}\n</script>\n'

    complet = (
        "<!doctype html>\n<html lang=\"fr\">\n<head>\n"
        "<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
        f"<title>{titre}</title>\n<style>\n{css}\n</style>\n</head>\n<body>\n{corps}</body>\n</html>\n"
    )
    apercu = f"<title>{titre}</title>\n<style>\n{css}\n</style>\n{corps}"

    dist = RACINE / "dist"
    dist.mkdir(exist_ok=True)
    (dist / "glossaire-statistique.html").write_text(complet, encoding="utf-8")
    (dist / "apercu.html").write_text(apercu, encoding="utf-8")
    print(f"{len(contenus)} notion(s) disponible(s) sur {sum(len(c['notions']) for c in sommaire['chapitres'])}.")
    print(f"{len(quiz)} notion(s) avec des questions d'entraînement.")
    print(f"{len(pages)} page(s) d'information.")
    print(f"dist/glossaire-statistique.html : {len(complet.encode('utf-8')) // 1024} Ko")


if __name__ == "__main__":
    main()
