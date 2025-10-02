
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';

const LawyerStats = () => {
  // Sample data - in a real app, this would come from the database
  const viewsData = [
    { name: 'Mon', views: 15 },
    { name: 'Tue', views: 22 },
    { name: 'Wed', views: 18 },
    { name: 'Thu', views: 25 },
    { name: 'Fri', views: 30 },
    { name: 'Sat', views: 12 },
    { name: 'Sun', views: 8 },
  ];
  
  const inquiriesData = [
    { name: 'Jan', value: 4 },
    { name: 'Feb', value: 7 },
    { name: 'Mar', value: 5 },
    { name: 'Apr', value: 10 },
    { name: 'May', value: 8 },
    { name: 'Jun', value: 12 },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Stats & Analytics</h2>
        <p className="text-gray-600">View insights about your profile performance</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Profile Summary</CardTitle>
            <CardDescription>Your profile performance at a glance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-3xl font-bold text-brand-600">124</p>
                <p className="text-sm text-gray-500">Profile Views</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-3xl font-bold text-brand-600">8</p>
                <p className="text-sm text-gray-500">Contact Requests</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-3xl font-bold text-brand-600">4.8</p>
                <p className="text-sm text-gray-500">Rating (5)</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-3xl font-bold text-brand-600">86%</p>
                <p className="text-sm text-gray-500">Response Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Weekly Profile Views</CardTitle>
            <CardDescription>How many users viewed your profile</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer 
              className="h-64"
              config={{ views: { label: 'Views' } }}
            >
              {/* Correctly render the chart as a React element */}
              {BarChart({ 
                data: viewsData, 
                categoryField: "name", 
                valueField: "views" 
              })}
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Monthly Inquiries</CardTitle>
          <CardDescription>Client inquiries over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer 
            className="h-64"
            config={{ value: { label: 'Inquiries' } }}
          >
            {/* Correctly render the chart as a React element */}
            {LineChart({ 
              data: inquiriesData, 
              categoryField: "name", 
              valueField: "value" 
            })}
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};

// Placeholder components for chart types since the actual chart library is missing proper exports
const BarChart = ({ 
  data, 
  categoryField = 'name', 
  valueField = 'value' 
}) => {
  return (
    <div className="flex items-end justify-between h-full w-full px-2">
      {data.map((item, index) => (
        <div key={index} className="flex flex-col items-center">
          <div 
            className="bg-brand-600 w-8 rounded-t" 
            style={{ height: `${(item[valueField] / 30) * 100}%` }}
          ></div>
          <span className="text-xs mt-2">{item[categoryField]}</span>
        </div>
      ))}
    </div>
  );
};

const LineChart = ({ 
  data, 
  categoryField = 'name', 
  valueField = 'value' 
}) => {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <div className="text-gray-400 italic">
        Line chart visualization placeholder
      </div>
    </div>
  );
};

export default LawyerStats;
