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
    <div className="bg-[#0B0D10] text-[#E6EAF0] h-full overflow-auto w-full p-6 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0]">Connections</h1>
          <p className="text-xs text-[#9AA4B2]">People in your professional network</p>
        </div>

        {data && data.length > 0 ? (
          <div className="flex flex-wrap gap-6 items-start">
            {data.map((connec) => (
              <Card key={connec._id} user={connec} size={"w-[min(20rem,92vw)] h-[min(26rem,75vh)]"} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#2A313B] bg-[#161B22] p-12 text-center">
            <h2 className="text-base font-semibold text-[#E6EAF0]">No connections found</h2>
            <p className="mt-1 max-w-sm text-xs text-[#9AA4B2]">
              Explore developer profiles in the Discover tab and send connection requests to grow your network.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Connection;
