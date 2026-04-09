- Create a service which is responsible for calling the API
- Set the API call inside the component only
- Fix the graph ui issues
  - Pie chart tooltip is going behind the total
  - When both charts are side by side, their height is not matching
  - Set the font weight 500 instead of bold on the graph labels
  - Remove the rounded corners from the bar graph
  - Chart is not mobile responsive it does not takes the 100% width, it takes some fixed width
- Move the date range selector on the top of the page
- Set the filter for customer name, customer email, shipping city, shipping country
- Let's keep the pending, cancelled, completed color code in style.scss and make it consistent across the table and graph
---------------------------------------------------------------------
- Stop sorting / filtering from the local


I want to Set the two graphs on the page
1. Set the graph for the number of orders per day
2. Set the pie chart based on the status of the orders
Here, I want to make the date range filter common so that it can apply the filter on both table and graph data as well
Should I keep the table filter to applicable on the graph as well

Can you share me the plan for this
