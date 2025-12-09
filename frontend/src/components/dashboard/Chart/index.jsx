import React, { useRef, useEffect } from 'react';
import './Chart.css';

const Chart = ({
  title,
  subtitle,
  type = 'line',
  data = [],
  labels = [],
  height = 300,
  colors = ['#0088CC', '#4CAF50', '#FFC107', '#FF4E33', '#9C27B0'],
  loading = false,
  className = '',
  onChartClick,
}) => {
  const canvasRef = useRef(null);
  const chartInstance = useRef(null);

  const renderMockChart = (ctx, width, height) => {
    // پس‌زمینه
    ctx.fillStyle = '#F8F9FA';
    ctx.fillRect(0, 0, width, height);

    // شبکه
    ctx.strokeStyle = '#E9ECEF';
    ctx.lineWidth = 1;
    
    // خطوط شبکه عمودی
    for (let i = 0; i <= width; i += width / 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }

    // خطوط شبکه افقی
    for (let i = 0; i <= height; i += height / 5) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    if (type === 'line') {
      // خط نمودار
      ctx.beginPath();
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const points = [
        { x: 50, y: height - 50 },
        { x: 150, y: 100 },
        { x: 250, y: 200 },
        { x: 350, y: 80 },
        { x: 450, y: height - 100 },
      ];

      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const xc = (points[i].x + points[i - 1].x) / 2;
        const yc = (points[i].y + points[i - 1].y) / 2;
        ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
      }
      ctx.quadraticCurveTo(
        points[points.length - 1].x,
        points[points.length - 1].y,
        points[points.length - 1].x,
        points[points.length - 1].y
      );
      ctx.stroke();

      // نقاط روی خط
      points.forEach(point => {
        ctx.beginPath();
        ctx.fillStyle = colors[0];
        ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    } else if (type === 'bar') {
      // نمودار میله‌ای
      const barWidth = 40;
      const barSpacing = 20;
      const maxValue = Math.max(...(data.length ? data : [100, 150, 80, 200, 120]));

      (data.length ? data : [100, 150, 80, 200, 120]).forEach((value, index) => {
        const x = 60 + index * (barWidth + barSpacing);
        const barHeight = (value / maxValue) * (height - 80);
        const y = height - 40 - barHeight;

        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(x, y, barWidth, barHeight);

        // سایه
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(x + 4, y + 4, barWidth, barHeight);
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${height}px`;

    renderMockChart(ctx, rect.width, height);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [type, data, labels, colors, height]);

  const handleClick = (event) => {
    if (onChartClick) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      onChartClick({ x, y });
    }
  };

  return (
    <div className={`chart-container ${className}`}>
      {title && (
        <div className="chart-header">
          <h3 className="chart-title">{title}</h3>
          {subtitle && <p className="chart-subtitle">{subtitle}</p>}
        </div>
      )}

      <div className="chart-wrapper">
        {loading ? (
          <div className="chart-loading">
            <div className="chart-loader"></div>
            <p>در حال بارگذاری نمودار...</p>
          </div>
        ) : (
          <>
            <canvas 
              ref={canvasRef} 
              className="chart-canvas"
              onClick={handleClick}
              style={{ height: `${height}px` }}
            />
            
            {/* اطلاعات روی نمودار */}
            <div className="chart-overlay">
              <div className="chart-legend">
                {labels.map((label, index) => (
                  <div key={index} className="legend-item">
                    <span 
                      className="legend-color" 
                      style={{ backgroundColor: colors[index % colors.length] }}
                    ></span>
                    <span className="legend-label">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Chart;