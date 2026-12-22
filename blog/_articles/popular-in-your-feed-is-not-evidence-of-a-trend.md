---
title: "Popular in your feed is not evidence of a trend."
description: "Finding useful technical content with sre-trends: inspect the source, collection window and missing data before treating a popular result as a signal."
---

You open YouTube to find a useful explanation of Kubernetes networking. An hour later, you have watched three predictions about the future of engineering, saved a dozen tabs, and still haven't answered the original question.

The same thing happens when researching a technical article. A busy discussion looks like evidence that a problem matters. A video with a large view count looks like a topic worth covering. An AI assistant can turn either into a convincing list of "viral ideas" without establishing what was actually collected.

There are two different jobs here: finding candidates and deciding what they establish. A recommendation feed can help with the first. It doesn't do the second for you.

Consider this an illustrative research workflow, not a claim that a particular topic is growing or that a publishing strategy has produced measured results.

## Start with a question smaller than "what's trending?"

"What should I learn about observability?" is too broad to evaluate. "Which explanations help distinguish tracing from logging when debugging a slow request?" gives you something to check.

The same applies to cloud operations, platform engineering, AI engineering and developer careers. A career video may attract attention because of an alarming headline, not because its advice is well supported. Popularity can help prioritize inspection; it cannot establish technical quality or predict an employment outcome.

Write down the topic, intended reader and question before collecting links. Then keep a candidate only if you can explain what it contributes.

## Make the collection inspectable

sre-trends brings collected content into a filterable reading radar, with source evidence, a weekly view and bookmarks stored in your browser. The aim is to reduce repeated searching without hiding where a result came from.

The working collection paths include Hacker News through an API and YouTube through public search HTML, with ordinary Chromium as a fallback. A manually dispatched GitHub Actions collector produces short-lived JSON artifacts; a separate Pages deployment publishes available results into the normal source tabs.

That is a snapshot pipeline, not a live search engine running inside the page. Reloading a report is not the same as collecting the platforms again. Check the collection time and method before interpreting what you see.

Topic searches can find the same video more than once. Matching results are deduplicated while retaining their topic labels. Those labels explain why an item entered the sample; they are not a guarantee that every result is relevant.

The public-page YouTube collector requires more than 1,000 known views. Exactly 1,000, fewer views, and unavailable view counts do not pass that filter. This is a selection rule, not evidence that the surviving videos are good. It also excludes potentially useful material with a smaller audience.

## A rank needs a denominator

The first result in a collected source sample is not necessarily the most popular result on that platform. It is the highest-ranked eligible item among the results this collection found.

Queries, result limits, source availability and collection time all shape that sample. Change them and the ordering can change without anything changing about the underlying content.

Keep the metrics in their own units. Hacker News points and comments are not YouTube views. None of those counts directly measures usefulness to your reader. A single observed view count also cannot establish growth: that would require comparable observations over time.

A practical review note can stay small:

```text
Question: which explanation helps debug a slow request?
Candidate: original source link and creator
Collection: method, observation time and requested window
Evidence: available count with its actual unit
Unknown: missing publication date or unavailable metrics
Decision: read, save, reject, or investigate further
```

Missing dates and metrics stay unavailable rather than becoming zero or a guessed timestamp. A relative publication label is not a verified publication time. A requested search window is not proof that every returned item falls within it.

## An unavailable source is not an empty conversation

A source tab or a catalog listing does not prove that collection works.

X API collection needs configured access; anonymous browser search redirects to login. Reddit exposed metadata in an ordinary desktop browser, but the Actions collection returned HTTP 403. TikTok search required login. Those outcomes are collection limitations, not evidence that nobody is discussing the topic there.

Substack and Medium, along with Apify providers, are catalog entries rather than connected ingestion. Ad libraries are research links, not imported ads or access to competitors' click and conversion analytics.

This distinction matters even when other sources succeed. A partial collection should remain partial. Filling missing platforms with invented engagement would make the page look more complete while making its conclusions less trustworthy.

The browser shows public-page snapshots for up to 24 hours. That display limit is not a guarantee of deletion from old deployments or CDN caches. Treat published metadata as public, not as a private research notebook.

## Save a question, not just a headline

After filtering by source and topic, open the original material. Check whether it answers the question, whether its examples are reproducible, and what assumptions it leaves unstated. A bookmark is useful when it preserves a reason to return, not just another title.

Browser-local bookmarks are a convenience, not a synchronized archive. The weekly view helps revisit the collected material; it is not an exhaustive history of every platform.

If you want to write about a recurring problem, use the template brief to define your own audience, question, evidence and proposed example. The brief is a starting structure, not actual AI-generated content. It should not clone the source, reproduce a transcript, or turn somebody else's explanation into a lightly reworded post.

For example, several explanations of observability might prompt an original lab comparing what logs and traces reveal about one deliberately slow dependency. The useful contribution would be the lab, its observations and its limits, not the popularity of the videos that prompted it.

Evaluate the workflow by whether you can return to a source, explain why you saved it, and identify what would change your conclusion. Guaranteed virality is not a meaningful promise here. A smaller reading queue with inspectable evidence is.

Explore the [sre-trends app](https://alejandrosanchezacosta.com/sre-trends/#/app) and its [source and collection documentation](https://github.com/asancheza/sre-trends). Use the collected results as candidates for your own investigation, not a platform-wide verdict on what matters.
