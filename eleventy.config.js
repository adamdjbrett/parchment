import fs from "node:fs";
import path from "node:path";
import { DateTime } from "luxon";
import pluginRss from "@11ty/eleventy-plugin-rss";
import pluginSyntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPlugin(pluginSyntaxHighlight);

  eleventyConfig.addGlobalData("metadata.buildTime", new Date().toISOString());

  // Support Jekyll-style front matter key: published: false
  eleventyConfig.addPreprocessor("published", "*", (data) => {
    if (data.published === false) {
      return false;
    }
  });

  eleventyConfig.addFilter("readableDate", (dateObj, format = "dd LLL yyyy") => {
    if (!dateObj) return "";
    return DateTime.fromJSDate(new Date(dateObj), { zone: "utc" }).toFormat(format);
  });

  eleventyConfig.addFilter("dateToRfc3339", (dateObj) => {
    if (!dateObj) return "";
    return DateTime.fromJSDate(new Date(dateObj), { zone: "utc" }).toISO();
  });

  eleventyConfig.addFilter("xmlEscape", (value) => {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&apos;");
  });

  eleventyConfig.addFilter("absoluteUrl", (url, baseHref) => {
    if (!url) return baseHref || "";
    try {
      return new URL(url, baseHref || "http://localhost:8080").toString();
    } catch {
      return url;
    }
  });

  eleventyConfig.addFilter("slugify", (value) => {
    return String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  });

  eleventyConfig.addCollection("posts", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("content/posts/**/*.{md,markdown,html,liquid,njk}")
      .filter((item) => item.data.published !== false)
      .sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("tagList", (collectionApi) => {
    const tags = new Set();
    const items = collectionApi
      .getFilteredByGlob("content/posts/**/*.{md,markdown,html,liquid,njk}")
      .filter((item) => item.data.published !== false);
    for (const item of items) {
      for (const tag of item.data.tags || []) {
        tags.add(tag);
      }
    }
    return [...tags].sort();
  });

  const passthroughCandidates = ["assets", "css", "js", "images", "img", "public"];
  for (const dir of passthroughCandidates) {
    const full = path.join(process.cwd(), dir);
    if (fs.existsSync(full)) {
      eleventyConfig.addPassthroughCopy({ [dir]: dir });
    }
  }

  return {
    templateFormats: ["md", "html", "liquid", "njk"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "liquid",
    dataTemplateEngine: "liquid",
    dir: {
      input: "content",
      includes: "../_includes",
      data: "../_data",
      output: "_site"
    }
  };
}
