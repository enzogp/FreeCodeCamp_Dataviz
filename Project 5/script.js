const url =
  "https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/movie-data.json";

const width = 1200;
const height = 700;
const legendHeight = 140;

const svg = d3
  .select("#chart")
  .attr("width", width)
  .attr("height", height + legendHeight);

const tooltip = d3.select("#tooltip");

const color = d3.scaleOrdinal([
  "#60a5fa",
  "#f59e0b",
  "#34d399",
  "#f87171",
  "#a78bfa",
  "#fb7185",
  "#22d3ee",
  "#84cc16",
  "#c084fc",
  "#f97316",
  "#2dd4bf",
  "#eab308"
]);

d3.json(url)
  .then(data => {
    const root = d3
      .hierarchy(data)
      .sum(d => d.value)
      .sort((a, b) => b.value - a.value);

    d3
      .treemap()
      .size([width, height])
      .paddingInner(1)(root);

    const categories = root.children.map(d => d.data.name);
    color.domain(categories);

    const tiles = svg
      .selectAll("g.tile-group")
      .data(root.leaves())
      .enter()
      .append("g")
      .attr("class", "tile-group")
      .attr("transform", d => `translate(${d.x0}, ${d.y0})`);

    tiles
      .append("rect")
      .attr("class", "tile")
      .attr("data-name", d => d.data.name)
      .attr("data-category", d => d.data.category)
      .attr("data-value", d => d.data.value)
      .attr("fill", d => color(d.data.category))
      .attr("width", d => d.x1 - d.x0)
      .attr("height", d => d.y1 - d.y0)
      .on("mouseover", function (event, d) {
        tooltip
          .style("opacity", 1)
          .attr("data-value", d.data.value)
          .html(
            `${d.data.name}<br>` +
            `Category: ${d.data.category}<br>` +
            `Value: ${d.data.value}`
          )
          .style("left", `${event.pageX + 15}px`)
          .style("top", `${event.pageY - 28}px`);
      })
      .on("mousemove", function (event) {
        tooltip
          .style("left", `${event.pageX + 15}px`)
          .style("top", `${event.pageY - 28}px`);
      })
      .on("mouseout", function () {
        tooltip.style("opacity", 0);
      });

    tiles
      .append("text")
      .attr("class", "tile-text")
      .selectAll("tspan")
      .data(d => d.data.name.split(/(?=[A-Z][^A-Z])/g))
      .enter()
      .append("tspan")
      .attr("x", 4)
      .attr("y", (d, i) => 13 + i * 10)
      .text(d => d);

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(60, ${height + 30})`);

    const legendItemWidth = 160;
    const legendItemHeight = 18;
    const itemsPerRow = 6;

    const legendGroups = legend
      .selectAll("g")
      .data(categories)
      .enter()
      .append("g")
      .attr("transform", (d, i) => {
        const x = (i % itemsPerRow) * legendItemWidth;
        const y = Math.floor(i / itemsPerRow) * 28;
        return `translate(${x}, ${y})`;
      });

    legendGroups
      .append("rect")
      .attr("class", "legend-item")
      .attr("width", legendItemHeight)
      .attr("height", legendItemHeight)
      .attr("fill", d => color(d));

    legendGroups
      .append("text")
      .attr("x", 24)
      .attr("y", 13)
      .text(d => d);
  })
  .catch(error => {
    console.error("Error loading treemap data:", error);
  });