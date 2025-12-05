export const applicationEmailTemplate = ({ title }: { title: string }): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>${title}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f7f7f7;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: auto;
          background-color: #ffffff;
          padding: 30px;
          border-radius: 8px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }
        .footer {
          font-size: 12px;
          color: #777;
          margin-top: 40px;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>${title}</h1>
        <p>If you did not expect this email, you can safely ignore it.</p>
        <div class="footer">
          &copy; 2025 OWMD. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
};
