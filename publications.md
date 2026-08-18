---
layout: page
title: Publications
subtitle: Amplitudes, positive geometry and a bit of machine learning
permalink: /publications/
---

The complete and always up-to-date list lives on
[INSPIRE-HEP](https://inspirehep.net/authors/1869011); my ORCID is
[0000-0003-3351-3681](https://orcid.org/0000-0003-3351-3681).

{% assign pub_groups = "papers,thesis,other" | split: "," %}
{% assign pub_titles = "Papers,PhD thesis,Other work" | split: "," %}

{% for group in pub_groups %}
{% assign items = site.data.publications[group] %}
{% if items and items.size > 0 %}
<h2 class="pub-heading">{{ pub_titles[forloop.index0] }}</h2>
<ol class="pub-list" role="list" reversed>
{% for pub in items %}
  <li class="pub">
    <span class="pub-title">{{ pub.title }}</span>
    <span class="pub-authors">{{ pub.authors }}</span>
    <span class="pub-meta">
      {% if pub.journal %}{{ pub.journal }}{% endif %}
      {% if pub.year %}<span class="dot">·</span>{{ pub.year }}{% endif %}
    </span>
    {% if pub.note %}<span class="pub-note">{{ pub.note }}</span>{% endif %}
    <span class="pub-links">
      {% if pub.arxiv %}<a href="https://arxiv.org/abs/{{ pub.arxiv }}">arXiv:{{ pub.arxiv }}</a>{% endif %}
      {% if pub.doi %}{% if pub.arxiv %}<span class="dot">·</span>{% endif %}<a href="https://doi.org/{{ pub.doi }}">DOI</a>{% endif %}
      {% if pub.url %}{% if pub.arxiv or pub.doi %}<span class="dot">·</span>{% endif %}<a href="{{ pub.url }}">{{ pub.url-label | default: "Link" }}</a>{% endif %}
    </span>
  </li>
{% endfor %}
</ol>
{% endif %}
{% endfor %}
