const educationUrl =
  "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json";
const countiesUrl =
  "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json";

const width = 1100;
const height = 700;

const svg = d3
  .select("#chart")
  .attr("width", width)
  .attr("height", height);

const tooltip = d3.select("#tooltip");

Promise.all([d3.json(educationUrl), d3.json(countiesUrl)])
  .then(([educationData, countiesData]) => {
    const educationByFips = new Map(
      educationData.map(d => [d.fips, d])
    );

    const minEdu = d3.min(educationData, d => d.bachelorsOrHigher);
    const maxEdu = d3.max(educationData, d => d.bachelorsOrHigher);

    const colors = [
      "#e5f5e0",
      "#c7e9c0",
      "#a1d99b",
      "#74c476",
      "#41ab5d",
      "#238b45",
      "#005a32"
    ];

    const colorScale = d3
      .scaleQuantize()
      .domain([minEdu, maxEdu])
      .range(colors);

    const counties = topojson.feature(
      countiesData,
      countiesData.objects.counties
    ).features;

    const statesMesh = topojson.mesh(
      countiesData,
      countiesData.objects.states,
      (a, b) => a !== b
    );

    const projection = d3.geoIdentity().fitSize([width, height - 80], {
      type: "FeatureCollection",
      features: counties
    });

    const path = d3.geoPath().projection(projection);

    svg
      .append("g")
      .selectAll("path")
      .data(counties)
      .enter()
      .append("path")
      .attr("class", "county")
      .attr("d", path)
      .attr("data-fips", d => d.id)
      .attr("data-education", d => {
        const countyData = educationByFips.get(d.id);
        return countyData ? countyData.bachelorsOrHigher : 0;
      })
      .attr("fill", d => {
        const countyData = educationByFips.get(d.id);
        return countyData
          ? colorScale(countyData.bachelorsOrHigher)
          : colors[0];
      })
      .on("mouseover", function (event, d) {
        const countyData = educationByFips.get(d.id);

        if (!countyData) return;

        tooltip
          .style("opacity", 1)
          .attr("data-education", countyData.bachelorsOrHigher)
          .html(
            `${countyData.area_name}, ${countyData.state}<br>` +
            `${countyData.bachelorsOrHigher}%`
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

    svg
      .append("path")
      .datum(statesMesh)
      .attr("class", "states")
      .attr("d", path);

    const legendWidth = 320;
    const legendHeight = 14;
    const legendX = width - 420;
    const legendY = height - 50;

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    const thresholds = colorScale.thresholds();
    const legendDomain = [minEdu, ...thresholds, maxEdu];
    const segmentWidth = legendWidth / colors.length;

    legend
      .selectAll("rect")
      .data(colors)
      .enter()
      .append("rect")
      .attr("x", (d, i) => i * segmentWidth)
      .attr("y", 0)
      .attr("width", segmentWidth)
      .attr("height", legendHeight)
      .attr("fill", d => d);

    const legendScale = d3
      .scaleLinear()
      .domain([minEdu, maxEdu])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .tickValues(legendDomain)
      .tickFormat(d => `${Math.round(d)}%`);

    legend
      .append("g")
      .attr("transform", `translate(0, ${legendHeight})`)
      .call(legendAxis);
  })
  .catch(error => {
    console.error("Error loading choropleth data:", error);
  });