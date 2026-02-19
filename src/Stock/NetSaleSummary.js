import { useEffect, useState, useRef } from "react";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Stack,
  Autocomplete,
  Radio,
  RadioGroup,
  Select,
  MenuItem
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

export default function NetSaleSummary() {

  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);

  /* ================= FINANCIAL YEAR DEFAULT ================= */

  const getFinancialYear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    let startYear = month >= 4 ? year : year - 1;
    let endYear = startYear + 1;

    return {
      start: `${startYear}-04-01`,
      end: `${endYear}-03-31`
    };
  };

  const fy = getFinancialYear();

  /* ================= STATE ================= */

  const [startDate, setStartDate] = useState(fy.start);
  const [endDate, setEndDate] = useState(fy.end);

  const [accounts, setAccounts] = useState([]);
  const [standards, setStandards] = useState([]);
  const [groups, setGroups] = useState([]);
  const [cities, setCities] = useState([]);

  const [partyMode, setPartyMode] = useState("all");
  const [standardMode, setStandardMode] = useState("all");
  const [groupMode, setGroupMode] = useState("all");

  const [selectedParty, setSelectedParty] = useState(null);
  const [selectedCity, setSelectedCity] = useState("");
  const [partyBookwise, setPartyBookwise] = useState(false);

  const [bookCode, setBookCode] = useState("");
  const [bookList, setBookList] = useState([]);

  /* ================= FETCH APIs ================= */

  useEffect(() => {
    axios.get("https://publication.microtechsolutions.net.in/php/Accountget.php")
      .then(res => setAccounts(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/Standardget.php")
      .then(res => setStandards(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/BookGroupget.php")
      .then(res => setGroups(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/Cityget.php")
      .then(res => setCities(res.data || []));
  }, []);

  /* ================= BOOK SEARCH ================= */

  const handleBookSearch = async () => {
    if (!bookCode) return;

    const res = await axios.get(
      `https://publication.microtechsolutions.net.in/php/Bookcodeget.php?BookCode=${bookCode}`
    );

    setBookList(res.data || []);
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") handleBookSearch();
  };

  /* ================= PRINT FUNCTION ================= */

  const handlePrint = async () => {
    setPrinting(true);

    setTimeout(async () => {
      try {
        const element = reportRef.current;
        if (!element) return;

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");

        pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
        window.open(pdf.output("bloburl"), "_blank");

      } catch (error) {
        console.error("PDF Error:", error);
      } finally {
        setPrinting(false);
      }
    }, 500);
  };

  /* ================= COMPACT UI STYLE ================= */

  const sectionBox = {
    border: "1px solid #dcdcdc",
    borderRadius: 1,
    p: 1.2,        // reduced padding
    mb: 2,         // reduced margin
    background: "#ffffff"
  };

  return (
    <Box sx={{ p: 2, bgcolor: "#f4f6f9", minHeight: "100vh" }}>

      <Typography variant="subtitle1" mb={2} fontWeight={600}>
        Net Sale Summary
      </Typography>

      {/* ================= PERIOD ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>Period</Typography>
        <Stack direction="row" spacing={2}>
          <TextField type="date" size="small"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)} />
          <TextField type="date" size="small"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)} />
        </Stack>
      </Paper>

      {/* ================= PARTY ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>Party</Typography>

        <RadioGroup row value={partyMode}
          onChange={(e) => setPartyMode(e.target.value)}>
          <FormControlLabel value="all" control={<Radio size="small" />} label="All" />
          <FormControlLabel value="selected" control={<Radio size="small" />} label="Selected" />
        </RadioGroup>

        <Stack direction="row" spacing={2} mt={1}>
          <Autocomplete
            size="small"
            fullWidth
            options={accounts}
            getOptionLabel={(o) => o.AccountName || ""}
            value={selectedParty}
            onChange={(e, v) => setSelectedParty(v)}
            renderInput={(params) =>
              <TextField {...params} size="small" placeholder="Select Party" />
            }
          />

          <FormControlLabel
            control={<Checkbox size="small"
              checked={partyBookwise}
              onChange={(e) => setPartyBookwise(e.target.checked)}
            />}
            label="Partywise?"
          />
        </Stack>
      </Paper>

      {/* ================= BOOK STANDARD ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>Book Standard</Typography>
        <RadioGroup row value={standardMode}
          onChange={(e) => setStandardMode(e.target.value)}>
          <FormControlLabel value="all" control={<Radio size="small" />} label="All" />
          <FormControlLabel value="selected" control={<Radio size="small" />} label="Selected" />
        </RadioGroup>
      </Paper>

      {/* ================= BOOK GROUP ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>Book Group</Typography>
        <RadioGroup row value={groupMode}
          onChange={(e) => setGroupMode(e.target.value)}>
          <FormControlLabel value="all" control={<Radio size="small" />} label="All" />
          <FormControlLabel value="selected" control={<Radio size="small" />} label="Selected" />
        </RadioGroup>

        <Box mt={1}>
          {groups.map((group, index) => (
            <FormControlLabel
              key={index}
              control={<Checkbox size="small" />}
              label={group.BookGroupName}
            />
          ))}
        </Box>
      </Paper>

      {/* ================= DISTRICT ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>District</Typography>
        <Select
          fullWidth
          size="small"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          {cities.map((city, index) => (
            <MenuItem key={index} value={city.CityName}>
              {city.CityName}
            </MenuItem>
          ))}
        </Select>
      </Paper>

      {/* ================= BOOK SELECTION ================= */}
      <Paper sx={sectionBox}>
        <Typography fontSize={13} fontWeight={600} mb={1}>Book Selection</Typography>

        <TextField
          size="small"
          fullWidth
          placeholder="Enter Book Code"
          value={bookCode}
          onChange={(e) => setBookCode(e.target.value)}
          onKeyDown={handleEnter}
        />

        <Box mt={1} sx={{
          border: "1px solid #999",
          height: 120,
          overflowY: "auto",
          fontSize: "11px"
        }}>
          <table width="100%" border="1" cellSpacing="0">
            <thead>
              <tr>
                <th>Book Code</th>
                <th>Book Name</th>
              </tr>
            </thead>
            <tbody>
              {bookList.map((book, index) => (
                <tr key={index}>
                  <td>{book.BookCode}</td>
                  <td>{book.BookName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Paper>

      {/* ================= BUTTONS ================= */}
      <Stack direction="row" spacing={2} justifyContent="center" mt={2}>
        <Button variant="contained"
          startIcon={<PrintIcon />}
          sx={{ px: 3 }}
          onClick={handlePrint}>
          PRINT
        </Button>

        <Button variant="contained"
          color="error"
          startIcon={<CloseIcon />}
          sx={{ px: 3 }}>
          CLOSE
        </Button>
      </Stack>

    </Box>
  );
}
