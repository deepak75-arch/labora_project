# Labora - Peer-to-Peer Rental Platform

A modern web application that connects lenders with renters for various products and equipment. Built with Next.js, TypeScript, Firebase, and Tailwind CSS.

## Features

- **AI-Powered Product Listings**
  - Smart pricing using TensorFlow.js ML model
  - Computer vision-based condition analysis
  - Market insights and demand-based pricing

- **Secure Booking System**
  - Real-time availability calendar
  - Secure payment processing
  - Insurance coverage for rentals
  - Delivery verification with AI damage detection

- **User Experience**
  - Responsive design for all devices
  - Intuitive multi-step forms
  - Real-time notifications

## Tech Stack

- **Frontend**: Next.js 13+ with App Router
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **AI/ML**: TensorFlow.js, Custom Computer Vision
- **Payments**: Razorpay Integration
- **Deployment**: Vercel

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project_10days
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory and add your Firebase configuration:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
   NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # App Router pages
├── components/             # Reusable components
├── contexts/               # React contexts
├── lib/                    # Utility functions and services
│   ├── auth/               # Authentication logic
│   ├── booking/            # Booking management
│   ├── ml/                 # Machine learning services
│   └── storage/            # File storage services
└── styles/                 # Global styles
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For any inquiries, please contact [your-email@example.com].
