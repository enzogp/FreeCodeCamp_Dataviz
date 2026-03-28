const url = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json";

const width = 1400;
const height = 650;
const padding = { top: 40, right: 30, bottom: 110, left: 110 };

const svg = d3
  .select("#chart")
  .attr("width", width)
  .attr("height", height);

const tooltip = d3.select("#tooltip");

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const colors = [
  "#313695",
  "#4575b4",
  "#74add1",
  "#abd9e9",
  "#fee090",
  "#fdae61",
  "#f46d43",
  "#d73027"
];

d3.json(url)
  .then(data => {
    const baseTemp = data.baseTemperature;
    const dataset = data.monthlyVariance;

    const years = dataset.map(d => d.year);
    const minYear = d3.min(years);
    const maxYear = d3.max(years);

    const temps = dataset.map(d => baseTemp + d.variance);
    const minTemp = d3.min(temps);
    const maxTemp = d3.max(temps);

    const xScale = d3
      .scaleBand()
      .domain(d3.range(minYear, maxYear + 1))
      .range([padding.left, width - padding.right]);

    const yScale = d3
      .scaleBand()
      .domain(d3.range(0, 12))
      .range([padding.top, height - padding.bottom]);

    const colorScale = d3
      .scaleQuantize()
      .domain([minTemp, maxTemp])
      .range(colors);

    const xAxis = d3
      .axisBottom(xScale)
      .tickValues(
        xScale.domain().filter(year => year % 10 === 0)
      )
      .tickFormat(d3.format("d"));

    const yAxis = d3
      .axisLeft(yScale)
      .tickFormat(monthIndex => monthNames[monthIndex]);

    svg
      .append("g")
      .attr("id", "x-axis")
      .attr("transform", `translate(0, ${height - padding.bottom})`)
      .call(xAxis);

    svg
      .append("g")
      .attr("id", "y-axis")
      .attr("transform", `translate(${padding.left}, 0)`)
      .call(yAxis);

    svg
      .selectAll(".cell")
      .data(dataset)
      .enter()
      .append("rect")
      .attr("class", "cell")
      .attr("data-month", d => d.month - 1)
      .attr("data-year", d => d.year)
      .attr("data-temp", d => baseTemp + d.variance)
      .attr("x", d => xScale(d.year))
      .attr("y", d => yScale(d.month - 1))
      .attr("width", xScale.bandwidth())
      .attr("height", yScale.bandwidth())
      .attr("fill", d => colorScale(baseTemp + d.variance))
      .on("mouseover", function (event, d) {
        const temp = (baseTemp + d.variance).toFixed(2);
        const variance = d.variance.toFixed(2);

        tooltip
          .style("opacity", 1)
          .attr("data-year", d.year)
          .html(
            `${d.year} - ${monthNames[d.month - 1]}<br>` +
            `${temp}℃<br>` +
            `${variance}℃ variance`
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

    const legendWidth = 360;
    const legendHeight = 18;
    const legendX = width / 2 - legendWidth / 2;
    const legendY = height - 55;

    const legendThresholds = colorScale.thresholds();
    const legendDomain = [minTemp, ...legendThresholds, maxTemp];
    const legendCellWidth = legendWidth / colors.length;

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    legend
      .selectAll("rect")
      .data(colors)
      .enter()
      .append("rect")
      .attr("x", (d, i) => i * legendCellWidth)
      .attr("y", 0)
      .attr("width", legendCellWidth)
      .attr("height", legendHeight)
      .attr("fill", d => d);

    const legendScale = d3
      .scaleLinear()
      .domain([minTemp, maxTemp])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .tickValues(legendDomain)
      .tickFormat(d => d.toFixed(1));

    legend
      .append("g")
      .attr("transform", `translate(0, ${legendHeight})`)
      .call(legendAxis);
  })
  .catch(error => {
    console.error("Error loading temperature data:", error);
  });