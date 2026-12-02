import React from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { ProjectCard } from '@/types';
import { VideoPopup } from '@/components/ui/video-popup';
import { FaGithub } from 'react-icons/fa';
import { ContainerScroll } from '@/components/ui/container-scroll-animation';

const CodeBlock = dynamic(() => import('@/components/ui/code-block').then((module) => module.CodeBlock));
const PORTFOLIO_SHOWCASE = '/personal-website-showcase.webp';

export const PROJECT_CARDS: ProjectCard[] = [
  {
    src: PORTFOLIO_SHOWCASE,
    title: 'Personal Website',
    category: 'Web Application',
    shortDescription: 'My portfolio for software, data, and AI work, with a 3D Travel Map, an interactive work history, and project demos.',
    titleAction: (
      <a
        href='https://github.com/WilliamJiH/WilliamJiH.github.io'
        target='_blank'
        rel='noopener noreferrer'
        className='inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors dark:bg-neutral-800 dark:hover:bg-neutral-700'
        aria-label='View Personal Website on GitHub'
      >
        <FaGithub className='w-5 h-5 text-gray-700 dark:text-gray-300' />
      </a>
    ),
    content: (
      <div>
        <div className='mx-auto max-w-3xl space-y-4 text-base leading-relaxed text-neutral-400 md:text-xl'>
          <p>
            I built this portfolio with Next.js, TypeScript, Tailwind CSS, Motion, and Three.js to bring my software,
            data, and AI work together. A violet loading screen leads into a homepage with a cursor-responsive particle
            wave and a rotating 3D Travel Map that reveals city names on hover.
          </p>
          <p>
            Purple particles connect Tech Stack, Work Experience, and Selected Projects as you scroll. On wider screens,
            a floating avatar provides navigation, and the experience map opens role details by city. On smaller screens,
            those roles appear in a dated timeline. The project details include demos, diagrams, and code samples.
          </p>
        </div>
        <div className='mt-8'>
          <ContainerScroll>
            <Image
              src={PORTFOLIO_SHOWCASE}
              alt='Current portfolio homepage with the violet particle wave, Travel Map, and top navigation'
              width={1600}
              height={1000}
              sizes='(min-width: 1024px) 840px, 90vw'
              className='block h-auto w-full'
              draggable={false}
            />
          </ContainerScroll>
        </div>
      </div>
    ),
  },
  {
    src: '/Campus Eats.png',
    title: 'Campus Eats',
    category: 'Food Delivery Platform',
    shortDescription: 'A student-led startup transforming campus dining with a centralized delivery system, mobile ordering, and dynamic discount mapping.',
    titleAction: (
      <a
        href='https://github.com/CampusEatsUofT'
        target='_blank'
        rel='noopener noreferrer'
        className='inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors dark:bg-neutral-800 dark:hover:bg-neutral-700'
        aria-label='View Campus Eats on GitHub'
      >
        <FaGithub className='w-5 h-5 text-gray-700 dark:text-gray-300' />
      </a>
    ),
    content: (
      <div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          Campus Eats is a student-led startup on a mission to transform the campus dining experience through an
          all-in-one mobile platform. Beyond our core Grab and Go central delivery system, we offer dine-in student
          coupons, food truck online ordering, and a dynamic food options exploration map to help students discover
          meals across campus.
        </p>
        <div className='flex justify-center my-6'>
          <VideoPopup
            imageSrc='/campus-eats-mobile.png'
            imageAlt='Campus Eats Mobile App Interface'
            youtubeEmbedUrl='https://www.youtube.com/embed/nSsBSv1q4Bc?si=DyvdCw1yVjZgHYLX'
            title='Watch the Campus Eats demo'
            className='max-w-3xl w-full'
          />
        </div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          We address the limitations of in-person-only ordering and the high fees of traditional delivery apps by
          offering a streamlined, affordable alternative. Through Campus Eats, students can browse menus, order ahead,
          skip lines, and access exclusive discounts—making campus dining more diverse, accessible, and student-friendly
          than ever.
        </p>
      </div>
    ),
  },
  {
    src: '/Savi Finance.png',
    title: 'Savi Finance',
    category: 'Financial Platform',
    shortDescription: 'A comprehensive wealth management platform enabling users to split expenses, track budgets, and manage multi-chain crypto assets in real-time.',
    titleAction: (
      <a
        href='https://github.com/cheapreats/'
        target='_blank'
        rel='noopener noreferrer'
        className='inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors dark:bg-neutral-800 dark:hover:bg-neutral-700'
        aria-label='View Savi Finance on GitHub'
      >
        <FaGithub className='w-5 h-5 text-gray-700 dark:text-gray-300' />
      </a>
    ),
    content: (
      <div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          Savi Finance is redefining how people manage money—by helping users align their finances with their life
          goals. Instead of chasing wealth for its own sake, Savi empowers individuals to make intentional, stress-free
          financial decisions through smart automation and meaningful insights.
        </p>
        <br />
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          Built on simplicity, collaboration, and completeness, Savi is a one-stop platform for everything from
          budgeting and expense splitting to tracking investments in crypto, stocks, and more. Our mission is to make
          the world&apos;s best financial habits accessible to everyone, everywhere.
        </p>
        <div className='flex justify-center my-6'>
          <VideoPopup
            imageSrc='/Savi-Architecture.png'
            imageAlt='Savi Finance Architecture Diagram'
            youtubeEmbedUrl='https://www.youtube.com/embed/1viQPZJ-nL8?si=I7BlcTsj8Qr7gYza'
            title='Watch the Savi Finance demo'
            className='max-w-3xl w-full'
          />
        </div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          In this project, I contributed to the design and development of the Crypto Wallet Tracking feature within the
          Savi Finance platform. Our goal was to allow users to track and manage their cryptocurrency assets across
          multiple wallets and blockchains in real-time. From the start, I focused on ensuring the system was modular,
          scalable, and secure. One of the first architectural decisions I proposed was to introduce a dedicated RPC
          server for handling all blockchain interactions. This server acts as the core service layer, fetching
          real-time wallet data, transactions, and market information from sources like Ethereum JSON-RPC, Coinbase API,
          Moralis, and Etherscan. By decoupling this service from the rest of the monolith, we were able to optimize for
          performance, reduce latency, and apply crypto-specific security controls without overcomplicating the main
          account system.
        </p>
        <div className='my-6 max-w-3xl mx-auto'>
          <CodeBlock
            language='graphql'
            filename='CryptoTransaction.gql'
            code={`export const cryptoTransactionSchema = gql\`
    type CryptoTransaction {
    id: DocumentId!
    transactionHash: String!
    amount: Float!
    currency: String!
    timestamp: DateTime!
    status: String!
    walletAddress: String!
    externalTransactionId: String # An identifier used by the third-party service for the transaction.
  }
  
  extend type Query {
    getCryptoTransaction(transactionId: DocumentId!): CryptoTransaction
    listCryptoTransactions(userId: DocumentId): [CryptoTransaction]
  }
\`

export const cryptoAccountSchema = gql\`
  enum CryptoAccountType {
    BITCOIN
    ETHEREUM
    LITECOIN
    RIPPLE
    CARDANO
    OTHER
  }
  
  # CryptoAccountBalance saves multiple snapshots(balance history) of a CryptoAccount
  type CryptoAccountBalance{
    id: DocumentId!
    cryptoAccountId: DocumentId!
    balance: Float! # This might now come directly from the third-party service
  }
  
  type CryptoAccount {
    id: DocumentId!
    userId: DocumentId!
    provider: String! # The third-party service provider, e.g., "Coinbase", "Binance"
    accountType: CryptoAccountType!
    currency: String!
    externalAccountId: String # The account ID from the third-party service
    createdAt: DateTime!
    updatedAt: DateTime
  }
  
  extend type Mutation {
    addCryptoAccount(input: AddCryptoAccountInput!): CryptoAccount
    deleteCryptoAccount(accountId: DocumentId!): String
  }
  
  input AddCryptoAccountInput {
    userId: DocumentId!
    provider: String!
    accessToken: String!
    accountId: String
  }
  
  extend type Query {
    getCryptoAccount(accountId: DocumentId!): CryptoAccount
    listCryptoAccounts(userId: DocumentId): [CryptoAccount]
  }
\``}
          />
        </div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          To support this at the data level, I led the introduction of two new data models: CryptoAccount and
          CryptoTransaction. Instead of retrofitting our existing account schema—which would have tightly coupled crypto
          data with traditional accounts—I proposed isolating the crypto logic to preserve modularity and make the
          feature easier to extend. We also implemented event sourcing to track balance history accurately over time.
          This prevents data inconsistency when users modify past transactions and allows us to render time-series
          visualizations across wallets. I extended the GraphQL schema to include account creation, deletion, and
          querying functionality, and introduced enums to support multiple blockchain types (Ethereum, Bitcoin, etc.)
          and account subtypes (like EOA vs contract wallets).
        </p>
        <div className='flex justify-center my-6'>
          <Image
            src='/Savi-Tradeoff.png'
            alt='Savi Finance Tradeoff Analysis'
            width={800}
            height={600}
            className='max-w-3xl w-full h-auto rounded-lg shadow-lg'
          />
        </div>
        <p
          className='text-neutral-400 text-base md:text-xl max-w-3xl mx-auto'
        >
          Throughout this process, I also conducted several trade-off analyses, such as whether to reuse the existing
          sba-account-api versus building a new dedicated service. While reusing code had short-term development
          advantages, we ultimately opted for a new service to better support long-term scalability and performance.
          Similarly, I compared balance storage options (float vs array vs event-sourcing) and pushed for event-driven
          architecture as a long-term, flexible solution. Overall, I approached this feature with a strong focus on
          extensibility, ensuring that as we onboard more blockchains or support new wallet types, the system would
          scale with minimal technical debt.
        </p>
        <div className='my-6 max-w-3xl mx-auto'>
          <div className='relative w-full' style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
            <iframe
              className='absolute inset-0 w-full h-full rounded-lg border-0'
              src='https://www.youtube.com/embed/N4ybVBGchrM'
              title='Backend Crypto RPC API Integration Demo'
              loading='lazy'
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
            />
          </div>
          <p className='text-center text-neutral-400 text-base md:text-lg mt-3 font-medium'>
            Backend Crypto RPC API Integration Demo
          </p>
        </div>
      </div>
    ),
  },
];
