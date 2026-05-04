import './globals.css';

export const metadata = {
  title: 'Invoice System',
  description: 'Professional invoice and billing management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <div className="nav-container">
            <a href="/" className="nav-link">Dashboard</a>
            <a href="/clients" className="nav-link">Clients</a>
            <a href="/invoices" className="nav-link">Invoices</a>
            <a href="/invoices/new" className="nav-link">Create Invoice</a>
          </div>
        </nav>
        <div className="container">
          {children}
        </div>
      </body>
    </html>
  );
}