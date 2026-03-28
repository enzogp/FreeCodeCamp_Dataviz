const url = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json";

const width = 920;
const height = 630;
const padding = 70;

const svg = d3
  .select("#chart")
  .attr("width", width)
  .attr("height", height);

const tooltip = d3.select("#tooltip");

d3.json(url)
  .then(data => {
    const dataset = data;

    const years = dataset.map(d => d.Year);
    const timesInSeconds = dataset.map(d => {
      const [minutes, seconds] = d.Time.split(":").map(Number);
      return minutes * 60 + seconds;
    });

    const minYear = d3.min(years);
    const maxYear = d3.max(years);

    const minTime = d3.min(timesInSeconds);
    const maxTime = d3.max(timesInSeconds);

    const xScale = d3
      .scaleLinear()
      .domain([minYear - 1, maxYear + 1])
      .range([padding, width - padding]);

    const yScale = d3
      .scaleLinear()
      .domain([maxTime + 5, minTime - 5])
      .range([height - padding, padding]);

    const xAxis = d3
      .axisBottom(xScale)
      .tickFormat(d3.format("d"));

    const yAxis = d3
      .axisLeft(yScale)
      .tickFormat(d => {
        const minutes = Math.floor(d / 60);
        const seconds = d % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      });

    svg
      .append("g")
      .attr("id", "x-axis")
      .attr("class", "axis")
      .attr("transform", `translate(0, ${height - padding})`)
      .call(xAxis);

    svg
      .append("g")
      .attr("id", "y-axis")
      .attr("class", "axis")
      .attr("transform", `translate(${padding}, 0)`)
      .call(yAxis);

    svg
      .selectAll(".dot")
      .data(dataset)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("r", 6)
      .attr("cx", d => xScale(d.Year))
      .attr("cy", d => {
        const [minutes, seconds] = d.Time.split(":").map(Number);
        return yScale(minutes * 60 + seconds);
      })
      .attr("data-xvalue", d => d.Year)
      .attr("data-yvalue", d => {
        const [minutes, seconds] = d.Time.split(":").map(Number);
        return new Date(Date.UTC(1970, 0, 1, 0, minutes, seconds));
      })
      .attr("fill", d => d.Doping ? "#ef4444" : "#2563eb")
      .on("mouseover", function (event, d) {
        tooltip
          .style("opacity", 1)
          .attr("data-year", d.Year)
          .html(
            `<strong>${d.Name}</strong> (${d.Nationality})<br>` +
            `Year: ${d.Year}, Time: ${d.Time}<br><br>` +
            `${d.Doping ? d.Doping : "No doping allegations"}`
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

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${width - 240}, ${padding + 20})`);

    legend
      .append("text")
      .attr("x", 0)
      .attr("y", 0)
      .text("No doping allegations");

    legend
      .append("circle")
      .attr("cx", 165)
      .attr("cy", -5)
      .attr("r", 6)
      .attr("fill", "#2563eb")
      .attr("stroke", "#1f2937");

    legend
      .append("text")
      .attr("x", 0)
      .attr("y", 28)
      .text("Riders with doping allegations");

    legend
      .append("circle")
      .attr("cx", 165)
      .attr("cy", 23)
      .attr("r", 6)
      .attr("fill", "#ef4444")
      .attr("stroke", "#1f2937");
  })
  .catch(error => {
    console.error("Error loading cyclist data:", error);
  });