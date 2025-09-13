import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

function CardList() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastViewedId, setLastViewedId] = useState(null);
  const [readyToRender, setReadyToRender] = useState(false);
  const navigate = useNavigate();
  const cardRefs = useRef({});
  const observer = useRef();

  const POSTS_PER_PAGE = 10;

  const fetchPosts = async (pageNum) => {
    setLoading(true);
    const res = await fetch(
      `https://jsonplaceholder.typicode.com/posts?_page=${pageNum}&_limit=${POSTS_PER_PAGE}`
    );
    const data = await res.json();
    setPosts((prev) => [...prev, ...data]);
    setHasMore(data.length === POSTS_PER_PAGE);
    setLoading(false);
  };

  useEffect(() => {
    const savedId = sessionStorage.getItem('lastViewedCardId');
    if (savedId) {
      setLastViewedId(parseInt(savedId));
    }
    fetchPosts(page);
  }, []);

  useEffect(() => {
    if (page > 1) {
      fetchPosts(page);
    }
  }, [page]);

  useEffect(() => {
    if (lastViewedId && posts.length > 0) {
      const card = cardRefs.current[lastViewedId];
      if (card) {
        card.scrollIntoView({ behavior: 'auto', block: 'center' });
        sessionStorage.removeItem('lastViewedCardId');
        setLastViewedId(null);
        setReadyToRender(true);
      } else if (hasMore) {
        setPage((prev) => prev + 1); // Load next page if card not found
      } else {
        setReadyToRender(true); // Stop trying if no more data
      }
    } else {
      setReadyToRender(true);
    }
  }, [posts]);

  const handleCardClick = (id) => {
    sessionStorage.setItem('lastViewedCardId', id);
    navigate(`/view/${id}`);
  };

  const lastCardRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  return (
    <div
      className="product-grid"
      style={{ visibility: readyToRender ? 'visible' : 'hidden' }}
    >
      {posts.map((post, index) => (
        <div
          key={post.id}
          className="product-card"
          ref={(el) => {
            cardRefs.current[post.id] = el;
            if (index === posts.length - 1) lastCardRef(el);
          }}
          onClick={() => handleCardClick(post.id)}
        >
          <img
            src={`https://picsum.photos/seed/${post.id}/300/200`}
            alt="Product"
            className="product-image"
          />
          <div className="product-info">
            <h3>{post.title}</h3>
            <p>{post.body.slice(0, 80)}...</p>
          </div>
        </div>
      ))}
      {loading && <p style={{ textAlign: 'center' }}>Loading more...</p>}
    </div>
  );
}

export default CardList;

// import React, { useEffect, useState, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';

// function CardList() {
//   const [posts, setPosts] = useState([]);
//   const [page, setPage] = useState(1);
//   const [loading, setLoading] = useState(false);
//   const [lastViewedId, setLastViewedId] = useState(null);
//   const navigate = useNavigate();
//   const cardRefs = useRef({});

//   const POSTS_PER_PAGE = 10;

//   // Fetch posts based on page
//   const fetchPosts = async (pageNum) => {
//     setLoading(true);
//     const res = await fetch(
//       `https://jsonplaceholder.typicode.com/posts?_page=${pageNum}&_limit=${POSTS_PER_PAGE}`
//     );
//     const data = await res.json();
//     setPosts((prev) => [...prev, ...data]);
//     setLoading(false);
//   };

//   useEffect(() => {
//     const savedId = sessionStorage.getItem('lastViewedCardId');
//     if (savedId) {
//       setLastViewedId(parseInt(savedId));
//     }
//     fetchPosts(page);
//   }, []);

//   useEffect(() => {
//     if (lastViewedId && posts.length > 0) {
//       const card = cardRefs.current[lastViewedId];
//       if (card) {
//         card.scrollIntoView({ behavior: 'auto', block: 'center' });
//         sessionStorage.removeItem('lastViewedCardId');
//         setLastViewedId(null);
//       } else {
//         // If card not found, load next page
//         setPage((prev) => prev + 1);
//       }
//     }
//   }, [posts]);

//   useEffect(() => {
//     if (page > 1) {
//       fetchPosts(page);
//     }
//   }, [page]);

//   const handleCardClick = (id) => {
//     sessionStorage.setItem('lastViewedCardId', id);
//     navigate(`/view/${id}`);
//   };

//   const handleScroll = () => {
//     const bottomReached =
//       window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;

//     if (bottomReached && !loading) {
//       setPage((prev) => prev + 1);
//     }
//   };

//   useEffect(() => {
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, [loading]);

//   return (
//     <div className="product-grid">
//       {posts.map((post) => (
//         <div
//           key={post.id}
//           className="product-card"
//           ref={(el) => (cardRefs.current[post.id] = el)}
//           onClick={() => handleCardClick(post.id)}
//         >
//           <img
//             src={`https://picsum.photos/seed/${post.id}/300/200`}
//             alt="Product"
//             className="product-image"
//           />
//           <div className="product-info">
//             <h3>{post.title}</h3>
//             <p>{post.body.slice(0, 80)}...</p>
//           </div>
//         </div>
//       ))}
//       {loading && <p style={{ textAlign: 'center' }}>Loading more...</p>}
//     </div>
//   );
// }

// export default CardList;
