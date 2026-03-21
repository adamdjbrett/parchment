export default {
  layout: "post.liquid",
  permalink: (data) =>
    data.published === false ? false : `/posts/${data.page.fileSlug}/index.html`,
};
