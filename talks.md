---
layout: page
title: Talks &amp; posters
subtitle: Slides and posters from seminars, schools and conferences
permalink: /talks/
---

<ul class="talk-list" role="list">
{% for talk in site.data.talks %}
  <li class="talk">
    {% if talk.thumb %}
    <a class="talk-thumb" href="{{ talk.pdf | relative_url }}" aria-label="{{ talk.title }} (PDF)">
      <img src="{{ talk.thumb | relative_url }}" alt="First slide of {{ talk.title }}" loading="lazy">
    </a>
    {% endif %}
    <div class="talk-body">
      <h2 class="talk-title"><a href="{{ talk.pdf | relative_url }}">{{ talk.title }}</a></h2>
      {% capture bits %}{% if talk.event %}{{ talk.event }}§{% endif %}{% if talk.date %}{{ talk.date }}§{% endif %}{% if talk.length %}{{ talk.length }}§{% endif %}{% endcapture %}
      {% assign parts = bits | split: "§" %}
      <p class="talk-meta">
        {% if talk.type %}<span class="talk-type">{{ talk.type }}</span>{% if parts.size > 0 %}<span class="dot">·</span>{% endif %}{% endif %}
        {% for part in parts %}{{ part }}{% unless forloop.last %}<span class="dot">·</span>{% endunless %}{% endfor %}
      </p>
      {% if talk.description %}<p class="talk-desc">{{ talk.description }}</p>{% endif %}
      <p class="talk-links">
        <a href="{{ talk.pdf | relative_url }}">{{ talk.file-label | default: "Slides (PDF)" }}</a>
        {% if talk.paper %}<span class="dot">·</span>
          <a href="{{ talk.paper }}">{{ talk.paper-label | default: "Paper" }}</a>
        {% endif %}
        {% if talk.video %}<span class="dot">·</span><a href="{{ talk.video }}">Video</a>{% endif %}
      </p>
    </div>
  </li>
{% endfor %}
</ul>

<p class="note">More to come — I still have a decade of old slides to dig out of my hard drive.</p>
