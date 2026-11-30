import axios from "axios";
import React, { useEffect, useState } from "react";
import { base_url } from "../utils/constants.js";
import { useDispatch} from "react-redux";
import { addConnection } from "../utils/connectionSlice.js";
import Card from "../components/Card.jsx";

const Connection = () => {
    const [data, setData] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
      const handleConnection = async () => {
    try {
      const response = await axios.get(base_url + "/user/connections", {
        withCredentials: true,
      });
      console.log(response.data.allConnections);
      dispatch(addConnection(response.data.allConnections));
      setData(response.data.allConnections);
      console.log("connections", data);
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };
    handleConnection();
  }, [dispatch]);
  return (
    <div className="bg-[#000000] text-[#F1F4F9] h-full overflow-auto w-full p-4 sm:p-8 font-body selection:bg-[#E8602E]/30 selection:text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold font-display tracking-tight text-white">Connections</h1>
          <p className="text-xs text-[#9FA7B6]">People in your professional network</p>
        </div>

        {data && data.length > 0 ? (
          <div className="flex flex-wrap gap-4 sm:gap-6 items-start justify-center sm:justify-start">
            {data.map((connec) => (
              <Card key={connec._id} user={connec} size={"w-[min(20rem,100%)] h-[min(28rem,75vh)]"} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#222634] bg-[#0A0C11] p-12 text-center shadow-xl">
            <h2 className="text-base font-bold font-display text-white">No connections found</h2>
            <p className="mt-1 max-w-sm text-xs text-[#9FA7B6] leading-relaxed">
              Explore developer profiles in the Discover tab and send connection requests to grow your network.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Connection;
